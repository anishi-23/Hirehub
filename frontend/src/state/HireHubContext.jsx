import axios from "axios";
import { createContext, useContext, useEffect, useMemo, useReducer } from "react";

const initialState = {
  auth: { loading: false, user: null, initialized: false },
  job: {
    allJobs: [],
    loading: false,
    allAdminJobs: [],
    singleJob: null,
    searchJobByText: "",
    allAppliedJobs: [],
    searchedQuery: "",
    savedJobIds: [],
  },
  company: { singleCompany: null, companies: [], searchCompanyByText: "" },
  application: { applicants: null },
};

const HireHubContext = createContext(null);

function getInitialState() {
  if (typeof window === "undefined") return initialState;

  try {
    const savedState = JSON.parse(localStorage.getItem("hirehub-state"));
    return {
      ...initialState,
      auth: {
        ...initialState.auth,
        user: savedState?.auth?.user || null,
        loading: false,
        initialized: false,
      },
      job: {
        ...initialState.job,
        savedJobIds: Array.isArray(savedState?.job?.savedJobIds) ? savedState.job.savedJobIds : [],
      },
    };
  } catch {
    return initialState;
  }
}

function reducer(state, { type, payload }) {
  if (type === "auth/clearSession") {
    return {
      ...state,
      auth: { ...initialState.auth, initialized: true },
      job: {
        ...state.job,
        allAdminJobs: [],
        singleJob: null,
        allAppliedJobs: [],
        searchJobByText: "",
      },
      company: { ...initialState.company },
      application: { ...initialState.application },
    };
  }

  if (type === "job/toggleSavedJob") {
    const exists = state.job.savedJobIds.includes(payload);
    return {
      ...state,
      job: {
        ...state.job,
        savedJobIds: exists
          ? state.job.savedJobIds.filter((id) => id !== payload)
          : [...state.job.savedJobIds, payload],
      },
    };
  }

  const [group, field] = type.split("/");
  if (!state[group] || !(field in state[group])) return state;
  return { ...state, [group]: { ...state[group], [field]: payload } };
}

export function HireHubProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, getInitialState);

  // Persist only auth user preview and saved jobs (not stale API collections).
  useEffect(() => {
    try {
      localStorage.setItem(
        "hirehub-state",
        JSON.stringify({
          auth: { user: state.auth.user },
          job: { savedJobIds: state.job.savedJobIds },
        }),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [state.auth.user, state.job.savedJobIds]);

  // Verify HTTP-only cookie session on startup so local state never goes stale.
  useEffect(() => {
    let active = true;
    const syncSession = async () => {
      try {
        const res = await axios.get("/api/user/me", { withCredentials: true });
        if (!active) return;
        if (res.data?.success && res.data.user) {
          dispatch({ type: "auth/user", payload: res.data.user });
          dispatch({ type: "auth/initialized", payload: true });
        } else {
          dispatch({ type: "auth/clearSession" });
        }
      } catch {
        if (active) {
          dispatch({ type: "auth/initialized", payload: true });
        }
      }
    };
    syncSession();
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return (
    <HireHubContext.Provider value={value}>
      {children}
    </HireHubContext.Provider>
  );
}

export function useHireHub() {
  const context = useContext(HireHubContext);
  if (!context) {
    throw new Error("useHireHub must be used within a HireHubProvider");
  }
  return context;
}

export function useHireHubSelector(selector) {
  return selector(useHireHub().state);
}

export function useHireHubDispatch() {
  return useHireHub().dispatch;
}
