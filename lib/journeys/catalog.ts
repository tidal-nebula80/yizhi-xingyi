import { actions } from "./actions";
import { stops,type StopId } from "./places";

function describe(id:StopId) {
  const [group,city,roman,place,,activity,detail,country]=stops[id];
  return {
    name:group==="日常约会"?place:city+" · "+place,
    theme:detail, hint:"点书页里的纸片，"+actions[activity].label+"。",
    action:actions[activity].label,note:place+"的手记",group,
    words:[group,city,roman,place,detail,country,actions[activity].label].join(" ")
  };
}
export const journeys=Object.fromEntries((Object.keys(stops) as StopId[]).map(id=>[id,describe(id)])) as Record<StopId,ReturnType<typeof describe>>;
