import { one, q } from "./db";

export async function rateLimit(action: string, identifier: string, limit: number, windowSeconds: number): Promise<boolean> {
  const bucket = `${action}:${identifier}`;
  const row = await one<{ count: number; window_start: string }>(
    `insert into rate_limits (bucket, window_start, count) values ($1, now(), 1)
     on conflict (bucket) do update set
       count = case when rate_limits.window_start < now() - ($3 || ' seconds')::interval then 1 else rate_limits.count + 1 end,
       window_start = case when rate_limits.window_start < now() - ($3 || ' seconds')::interval then now() else rate_limits.window_start end
     returning count, window_start`,
    [bucket, identifier, String(windowSeconds)]
  );
  return (row?.count ?? 0) <= limit;
}
