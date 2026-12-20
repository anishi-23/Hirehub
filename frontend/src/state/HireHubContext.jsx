import { createContext, useContext, useEffect, useMemo, useReducer } from "react";

const initialState = {
  auth: { loading: false, user: null },
  job: {
    allJobs: [],
    allAdminJobs: [],
    singleJob: null,
    searchJobByText: "",
    allAppliedJobs: [],
    searchedQuery: "",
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
      auth: { ...initialState.auth, ...savedState?.auth, loading: false },
      job: { ...initialState.job, ...savedState?.job },
      company: { ...initialState.company, ...savedState?.company },
      application: { ...initialState.application, ...savedState?.application },
    };
  } catch {
    return initialState;
  }
}

function reducer(state, { type, payload }) {
  const [group, field] = type.split("/");
  if (!state[group] || !(field in state[group])) return state;
  return { ...state, [group]: { ...state[group], [field]: payload } };
}

export function HireHubProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, getInitialState);

  useEffect(() => {
    localStorage.setItem("hirehub-state", JSON.stringify(state));
  }, [state]);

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
