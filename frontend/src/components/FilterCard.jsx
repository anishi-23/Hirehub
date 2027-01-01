import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Label } from "./ui/label";
import { Button } from "./ui/button";

const filterData = [
  {
    filterType: "Work Mode & Location",
    array: ["Remote", "Berlin", "Munich", "London", "Islamabad", "Lahore", "Bengaluru"],
  },
  {
    filterType: "Role",
    array: ["Frontend", "Backend", "Full Stack", "Data", "Design", "DevOps"],
  },
  {
    filterType: "Salary (HireHub listings)",
    array: ["0-5 LPA", "5-15 LPA", "15+ LPA"],
  },
];

const FilterCard = ({ selectedValue, onChange, onClear }) => {
  return (
    <div className="w-full rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold">Filter Jobs</h1>
        {selectedValue && (
          <Button variant="ghost" size="sm" onClick={onClear} className="h-7 px-2 text-xs">
            Clear
          </Button>
        )}
      </div>
      <hr className="my-3 border-border" />

      <RadioGroup value={selectedValue} onValueChange={onChange}>
        {filterData.map((data, index) => (
          <div key={data.filterType} className="mb-4 last:mb-0">
            <h2 className="text-sm font-semibold">{data.filterType}</h2>
            <div className="mt-2 space-y-2">
              {data.array.map((item, idx) => {
                const itemId = `filter-${index}-${idx}`;
                return (
                  <div className="flex items-center space-x-2" key={itemId}>
                    <RadioGroupItem value={item} id={itemId} />
                    <Label htmlFor={itemId} className="cursor-pointer font-normal">
                      {item}
                    </Label>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
};

export default FilterCard;
