#### 7.3 Database access matrix (basis for A’s RLS policies)

OA = Owner or Admin of the project’s workspace. PD = PM or Developer assigned to the project (OA included where stated). PT = any non-client project member. CL = the client of that project. Default is deny.
| Table | Select | Insert | Update | Delete |
| --- | --- | --- | --- | --- |
| profiles | Self and people who share a workspace or project | Self (automatic) | Self | None |
| workspaces | Members | Verified user via onboarding | Owner | Owner |
| workspace_members | Members of that workspace | OA through server | OA through server | OA (last Owner protected) |
| workspace_invitations | OA | OA | OA (revoke as status) | None |
| projects | OA, PT, CL | OA, PM (creator auto-assigned) | OA, PM own | Owner |
| project_members | OA, PT; CL sees own row | OA, PM own (team); server on project creation / client acceptance | None | OA, PM own |
| project_invitations | OA, PM own | OA, PM own | OA, PM own (revoke) | None |
| original_requests | OA, PT | OA, PD | None | None |
| analysis_versions | OA, PT | Server (OA, PD) | Server (status only) | None |
| requirements | OA, PT | OA, PD | OA, PD | None |
| questions | OA, PT; CL published and answered only | Server (B) | OA, PD | OA, PD while draft |
| client_responses | OA, PT; CL own | CL on published questions; OA, PD recorded | None | None |
| project_briefs | OA, PT; CL status in_review or approved only | OA, PD | Status by C function only; blocked once approved | None |
| approvals | OA, PT, CL | OA, PM own (developer side); CL (client side) | None | None |
| tasks | OA, PT (Viewer read only); CL none (PD-08) | OA, PM own | OA, PM own; status by roles in 1.7 | OA, PM own |
| resources | OA, PT; CL only client_shared | Per upload rights in 1.7 | Uploader, OA | Uploader, OA, PM own |
| resource_permissions | Same as resources | Uploader (CL: `client_shared` only), OA, PM own | Same (CL: `client_shared` only) | Same |
| activity_logs | OA all in workspace; PT own project; CL none | Server only | None (trigger blocks) | None (trigger blocks) |
