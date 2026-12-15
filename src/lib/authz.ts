import { notFound, redirect } from "next/navigation";
import { currentUser, requireUser, type SessionUser } from "./auth";
import { one } from "./db";

/**
 * Authorisation lives here, not in the component tree.
 * Rule: a project is owned by exactly one profile (`projects.owner_id`); members
 * are rows in `project_members`. Only the owner may publish, edit, create or
 * close opportunities, accept or reject applications, and remove members.
 * Members may post updates. Everyone else gets 404, never 403, so the existence
 * of a private record is not confirmed.
 */

export type Project = {
  id: string;
  slug: string;
  owner_id: string;
  kind: string;
  name: string;
  status: string;
  [k: string]: any;
};

export async function requireOwner(projectId: string): Promise<{ user: SessionUser; project: Project }> {
  const user = await requireUser();
  const project = await one<Project>(`select * from projects where id = $1`, [projectId]);
  if (!project) notFound();
  if (project!.owner_id !== user.id) notFound();
  return { user, project: project! };
}

export async function requireMember(projectId: string): Promise<{ user: SessionUser; project: Project; isOwner: boolean }> {
  const user = await requireUser();
  const project = await one<Project>(`select * from projects where id = $1`, [projectId]);
  if (!project) notFound();
  const isOwner = project!.owner_id === user.id;
  if (!isOwner) {
    const member = await one(`select 1 from project_members where project_id = $1 and profile_id = $2`, [projectId, user.id]);
    if (!member) notFound();
  }
  return { user, project: project!, isOwner };
}

export async function requireUserOrLogin(next: string): Promise<SessionUser> {
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

export async function isBlockedEither(a: string, b: string): Promise<boolean> {
  const row = await one(
    `select 1 from blocks where (blocker_id = $1 and blocked_id = $2) or (blocker_id = $2 and blocked_id = $1)`,
    [a, b]
  );
  return !!row;
}
