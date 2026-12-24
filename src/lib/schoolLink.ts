import { useMemo } from "react";
import { readGroup } from "./booking";
import { useHydrated } from "./hydrated";
import { SCHOOL, WEEKEND } from "./offers";

/** What changes when a parent arrives through their school's own link: the
 *  school's name, the weekend it chose, its class time and its price. */
export function useSchoolLink() {
  const hydrated = useHydrated();
  return useMemo(() => {
    const { group, batch } = hydrated ? readGroup() : { group: "", batch: "" };
    return {
      group,
      batch,
      time: group ? SCHOOL.weekendTime : WEEKEND.time,
      price: group ? WEEKEND.groupPrice : WEEKEND.price,
    };
  }, [hydrated]);
}
