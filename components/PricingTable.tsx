import { cn } from "@/lib/utils";

type PricingRow = {
  model: string;
  minor: string;
  major: string;
};

function PriceCell({
  value,
  light,
}: {
  value: string;
  light: boolean;
}) {
  if (value === "n/a") {
    return (
      <span
        className={
          light ? "text-[#a1a1aa]" : "text-[color:var(--color-silver-600)]"
        }
      >
        n/a
      </span>
    );
  }

  return (
    <>
      <span
        className={cn(
          "text-[10px] uppercase tracking-[0.18em]",
          light ? "text-[#71717a]" : "text-[color:var(--color-silver-500)]"
        )}
      >
        from
      </span>{" "}
      <span className={light ? "font-semibold text-[#111113]" : "text-white"}>
        {value}
      </span>
    </>
  );
}

function PricingCard({
  row,
  striped,
  index,
  light,
}: {
  row: PricingRow;
  striped: boolean;
  index: number;
  light: boolean;
}) {
  return (
    <div
      className={cn(
        "px-4 py-4",
        striped &&
          index % 2 === 0 &&
          (light ? "bg-black/[0.025]" : "bg-white/[0.01]")
      )}
    >
      <p className={light ? "font-semibold text-[#111113]" : "font-normal text-white"}>
        {row.model}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-4">
        <div>
          <p
            className={cn(
              "text-[10px] uppercase tracking-[0.18em]",
              light ? "text-[#71717a]" : "text-[color:var(--color-silver-500)]"
            )}
          >
            Minor Service
          </p>
          <div
            className={cn(
              "mt-1 text-sm",
              light ? "text-[#3f3f46]" : "text-[color:var(--color-silver-300)]"
            )}
          >
            <PriceCell value={row.minor} light={light} />
          </div>
        </div>
        <div>
          <p
            className={cn(
              "text-[10px] uppercase tracking-[0.18em]",
              light ? "text-[#71717a]" : "text-[color:var(--color-silver-500)]"
            )}
          >
            Major Service
          </p>
          <div
            className={cn(
              "mt-1 text-sm",
              light ? "text-[#3f3f46]" : "text-[color:var(--color-silver-300)]"
            )}
          >
            <PriceCell value={row.major} light={light} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PricingTable({
  rows,
  className,
  striped = false,
  tone = "dark",
}: {
  rows: PricingRow[];
  className?: string;
  striped?: boolean;
  tone?: "dark" | "light";
}) {
  const light = tone === "light";

  return (
    <div className={className}>
      <div
        className={cn(
          "overflow-hidden rounded-2xl md:hidden",
          light
            ? "surface-light divide-y divide-black/10"
            : "divide-y divide-white/10 glass-card ring-silver"
        )}
      >
        {rows.map((row, index) => (
          <PricingCard
            key={row.model}
            row={row}
            striped={striped}
            index={index}
            light={light}
          />
        ))}
      </div>

      <div
        className={cn(
          "hidden overflow-hidden rounded-2xl md:block",
          light ? "surface-light" : "glass-card ring-silver"
        )}
      >
        <table className="w-full table-fixed text-sm">
          <colgroup>
            <col className="w-1/2" />
            <col className="w-1/4" />
            <col className="w-1/4" />
          </colgroup>
          <thead className={light ? "bg-[#111113]" : "bg-white/[0.04]"}>
            <tr
              className={cn(
                "text-left text-[11px] uppercase tracking-[0.18em]",
                light ? "text-white/90" : "text-[color:var(--color-silver-300)]"
              )}
            >
              <th className="px-5 py-4 font-semibold">Model</th>
              <th className="px-5 py-4 font-semibold">Minor Service</th>
              <th className="px-5 py-4 font-semibold">Major Service</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr
                key={row.model}
                className={cn(
                  "transition",
                  light
                    ? "border-t border-black/[0.07] hover:bg-black/[0.03]"
                    : "border-t border-white/5 hover:bg-white/[0.03]",
                  striped &&
                    index % 2 === 0 &&
                    (light ? "bg-black/[0.02]" : "bg-white/[0.01]")
                )}
              >
                <td
                  className={cn(
                    "px-5 py-4",
                    light
                      ? "font-medium text-[#111113]"
                      : "font-normal text-white"
                  )}
                >
                  {row.model}
                </td>
                <td
                  className={cn(
                    "whitespace-nowrap px-5 py-4",
                    light
                      ? "text-[#3f3f46]"
                      : "text-[color:var(--color-silver-300)]"
                  )}
                >
                  <PriceCell value={row.minor} light={light} />
                </td>
                <td
                  className={cn(
                    "whitespace-nowrap px-5 py-4",
                    light
                      ? "text-[#3f3f46]"
                      : "text-[color:var(--color-silver-300)]"
                  )}
                >
                  <PriceCell value={row.major} light={light} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
