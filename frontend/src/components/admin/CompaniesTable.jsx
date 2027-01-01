import { useMemo } from "react";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Edit2, MoreHorizontal } from "lucide-react";
import { useHireHubSelector } from "@/state/HireHubContext";
import { useRouter } from "@/lib/navigation";

const CompaniesTable = () => {
  const { companies, searchCompanyByText } = useHireHubSelector((store) => store.company);
  const router = useRouter();

  const filterCompany = useMemo(() => {
    const query = (searchCompanyByText || "").trim().toLowerCase();
    return (companies || []).filter((company) => {
      if (!query) return true;
      return company?.name?.toLowerCase().includes(query);
    });
  }, [companies, searchCompanyByText]);

  return (
    <div>
      <Table>
        <TableCaption>A list of your recent registered companies</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Logo</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filterCompany.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="py-6 text-center text-muted-foreground">
                No companies registered yet.
              </TableCell>
            </TableRow>
          ) : (
            filterCompany.map((company) => (
              <TableRow key={company._id}>
                <TableCell>
                  <Avatar>
                    <AvatarImage src={company?.logo || undefined} alt={company?.name || "Company"} />
                    <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                      {company?.name?.slice(0, 1)?.toUpperCase() || "C"}
                    </AvatarFallback>
                  </Avatar>
                </TableCell>
                <TableCell>{company?.name}</TableCell>
                <TableCell>{company?.createdAt?.split("T")[0] || "NA"}</TableCell>
                <TableCell className="text-right">
                  <Popover>
                    <PopoverTrigger aria-label="Company actions">
                      <MoreHorizontal className="inline-block cursor-pointer" />
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-32">
                      <button
                        type="button"
                        onClick={() => router.push(`/admin/companies/${company._id}`)}
                        className="flex w-full items-center gap-2 cursor-pointer text-sm"
                      >
                        <Edit2 className="w-4" />
                        <span>Edit</span>
                      </button>
                    </PopoverContent>
                  </Popover>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default CompaniesTable;
