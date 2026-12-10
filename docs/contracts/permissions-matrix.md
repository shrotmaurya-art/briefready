#### 1.7 How developer, team members and client interact

One workspace architecture serves everyone: an individual’s personal workspace is a workspace with one member. Workspace membership and project membership are separate. The role sets what a person can do; project assignment sets where. Owner and Admin see all workspace projects (to manage assignments); no other role gets automatic access to every project. Clients never see internal notes or unrelated workspace data.
| Capability | Owner | Admin | PM | Dev | Designer | Viewer | Client |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Workspace settings; delete workspace | Yes | — | — | — | — | — | — |
| Invite or remove members; change roles | Yes | Yes | — | — | — | — | — |
| Create projects; invite clients | Yes | Yes | Yes | — | — | — | — |
| Assign members to a project | Yes | Yes | Own | — | — | — | — |
| See a project | All | All | Own | Own | Own | Own | Own |
| Run AI analysis; edit requirements and brief | Yes | Yes | Own | Own | — | — | — |
| Publish questions; record external answers | Yes | Yes | Own | Own | — | — | — |
| Answer questions in the portal | — | — | — | — | — | — | Yes |
| See internal notes and AI recommendations | Yes | Yes | Own | Own | Own | Read | No |
| Approve scope | Yes | Yes | Own | — | — | — | Client side |
| Create and assign tasks | Yes | Yes | Own | — | — | — | — |
| Update task status | Yes | Yes | Own | Own | Own | — | — |
| Upload files | Yes | Yes | Own | Own | Own | — | Own |
| View progress and shared files | Yes | Yes | Own | Own | Own | Own | Shared |

“Own” means projects the member is assigned to. Example [PDF, illustrative]: workspace ABC Development Team has Project 1 (E-commerce Website: Alex PM, Rahul backend developer, Sam designer, Client A) and Project 2 (College Management System: Alex PM, John developer, Client B). Rahul and Sam cannot open Project 2; John cannot open Project 1; Client A sees only Project 1.
