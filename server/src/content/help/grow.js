/** Help Center articles (grow). Plain data: see ../helpArticles.js for the article shape and the writing rules. */
const img = (slug, file, w, h, alt) => ({ src: `/img/help/${slug}/${file}`, w, h, alt });


const HANDOFF = {
  slug: 'how-to-hand-signed-carriers-to-dispatchers',
  group: 'grow',
  title: 'How to hand signed carriers to a dispatcher',
  description: 'On a DispatchDesk team, carriers that sales signs wait in To assign until the owner, a manager or the dispatch team lead picks a dispatcher. With screenshots.',
  published: '2026-12-23',
  updated: '2026-12-27',
  feature: 'teams',
  appPath: '/app/team?tab=assign',
  appLabel: 'Open To assign',
  intro: 'On a team, the person who signs a carrier is often not the person who dispatches it. When a salesperson signs a carrier, DispatchDesk puts it in the **To assign** list on the Team page. The owner, a manager or the dispatch team lead picks a dispatcher there, and both people are told.',
  lead: 'The orange numbers in each screenshot match the numbered steps above it.',
  steps: [
    {
      title: 'Sales signs the carrier',
      body: [
        { p: 'A carrier counts as signed when it moves to the **Customer** stage. The salesperson opens the carrier page and does this:' },
        { ol: [
          'Click **Customer** in the stage bar. It sits under the header of the carrier page.',
        ] },
        { img: img('how-to-hand-signed-carriers-to-dispatchers', '01-move-to-customer.jpg', 1280, 596, 'A carrier page in the Trial stage with the Customer step of the stage bar marked') },
        { p: 'The handoff starts on its own when the person who signs the carrier does not dispatch it: a member with the **Sales** role, or any member without the **Dispatch** tools. If a dispatcher already has the carrier, nothing changes.' },
      ],
    },
    {
      title: 'Check that it is waiting for a dispatcher',
      body: [
        { p: 'After the move, the **Pipeline** card on the carrier page shows where the carrier stands.' },
        { ol: [
          '**Signed by** shows who gets the credit for the carrier.',
          '**Waiting for a dispatcher** means it is in the To assign list. The salesperson has nothing more to do.',
        ] },
        { img: img('how-to-hand-signed-carriers-to-dispatchers', '02-waiting-for-a-dispatcher.jpg', 816, 888, 'The Pipeline card of a carrier page with Signed by and the Waiting for a dispatcher badge marked') },
        { p: 'A signed carrier that nobody dispatches yet, and that is not in the list, shows a button instead.' },
        { ol: [
          'Click **Hand to dispatch** to send the carrier to dispatch yourself.',
        ] },
        { img: img('how-to-hand-signed-carriers-to-dispatchers', '03-hand-to-dispatch.jpg', 816, 918, 'The Pipeline card of a signed carrier with the Hand to dispatch button marked') },
      ],
    },
    {
      title: 'Open To assign',
      body: [
        { p: 'The owner, every manager and the dispatch team lead get a notification when a carrier needs a dispatcher. The person who signed it does not get one for their own carrier.' },
        { ol: [
          'Click the bell at the top of the app.',
          'The notification names the carrier and who signed it. Click it to go straight to **To assign**.',
        ] },
        { img: img('how-to-hand-signed-carriers-to-dispatchers', '04-notification.jpg', 1280, 660, 'The Notifications list with a notice that a carrier needs a dispatcher marked') },
        { p: 'You can also start from the Team page. In the left menu, click **Team**.' },
        { ol: [
          'The yellow bar shows how many signed carriers are waiting. Click **Assign**.',
          'Or click the **To assign** tab. The number next to it is the number of carriers waiting.',
        ] },
        { img: img('how-to-hand-signed-carriers-to-dispatchers', '05-banner.jpg', 1280, 406, 'The Team page with the bar that counts signed carriers waiting for a dispatcher and the To assign tab marked') },
        { note: 'Only the owner, managers and the dispatch team lead see the yellow bar and the **To assign** tab.' },
      ],
    },
    {
      title: 'Pick a dispatcher and assign',
      body: [
        { p: 'The **Waiting for a dispatcher** card lists the carriers, with the one that has waited longest at the top.' },
        { ol: [
          'Each row shows the carrier, its DOT and MC numbers, city, equipment, truck count, who signed it, when, and the dispatch fee if one is set. Click the name to open the carrier page.',
          'Choose the dispatcher. The list holds every team member who has the **Dispatch** tools, including the owner and managers.',
          'Click **Assign**.',
        ] },
        { img: img('how-to-hand-signed-carriers-to-dispatchers', '06-pick-a-dispatcher.jpg', 1280, 574, 'The Waiting for a dispatcher card with a carrier row, the dispatcher list and the Assign button marked') },
        { p: 'If the card says nobody in the team has the Dispatch tools yet, invite a dispatcher or turn on **Dispatch** for a member in the **Members** tab first. See [How to set roles and work areas for team members](/help/how-to-set-team-roles-and-work-areas).' },
      ],
    },
    {
      title: 'See what was handed over',
      body: [
        { p: 'The carrier leaves the waiting list and moves to the card below it.' },
        { ol: [
          '**Handed over in the last 30 days** shows each carrier, who signed it, who dispatches it now, and when it was handed over.',
        ] },
        { img: img('how-to-hand-signed-carriers-to-dispatchers', '07-handed-over.jpg', 1280, 420, 'The Handed over in the last 30 days card with the carrier that was just assigned marked') },
        { p: 'The dispatcher gets a notification that starts with **New carrier for you**. It opens the carrier page.' },
        { ol: [
          '**Assigned dispatcher** now shows the dispatcher.',
          'The card says who has the carrier for dispatch and since when.',
        ] },
        { img: img('how-to-hand-signed-carriers-to-dispatchers', '08-dispatcher-has-it.jpg', 816, 934, 'The Pipeline card as the dispatcher sees it, with the Assigned dispatcher field and the line that says who has the carrier marked') },
        { ul: [
          'The dispatcher can open the carrier and work on it, even if they do not see the rest of the team’s carriers.',
          'The carrier still belongs to the salesperson, so they can keep following it. They get a notification that says who has it now.',
          'The handoff also shows in the team’s **Activity** tab.',
        ] },
      ],
    },
    {
      title: 'Or let carriers go to dispatchers in turn',
      body: [
        { p: 'If you do not want to pick a dispatcher each time, open the **Settings** tab on the Team page.' },
        { ol: [
          'Open **Carriers sales signs go to**.',
          'Choose **The next dispatcher in turn**, then click **Save settings**.',
        ] },
        { img: img('how-to-hand-signed-carriers-to-dispatchers', '09-handoff-mode.jpg', 1120, 660, 'The Team settings card with the Carriers sales signs go to list open and The next dispatcher in turn marked') },
        { p: 'From then on, each newly signed carrier goes straight to the next dispatcher, and that dispatcher gets a notification. The turn goes through the members who have the **Dispatch** tools, in the order they joined. The owner and managers are not part of the turn. Carriers that are already waiting stay in **To assign** until you assign them.' },
      ],
    },
  ],
  goodToKnow: [
    'Only the owner, managers and the dispatch team lead can assign carriers, unless the owner gives another member the **Assign signed carriers** permission. Both the owner and a manager can change **Carriers sales signs go to**.',
    'If the owner, a manager or a dispatcher moves a salesperson’s carrier to **Customer**, the salesperson who owns the carrier still gets the **Signed by** credit.',
    'With **The next dispatcher in turn** chosen, a carrier still goes to **To assign** when no member other than the owner and managers has the Dispatch tools.',
    'A carrier that is already waiting cannot be sent again. **Hand to dispatch** is hidden while it waits and after a dispatcher has it.',
    'The **Overview** tab counts **Waiting to assign**, **Carriers signed** per person and **Carriers dispatched** per person. See [How to set up and manage a team](/help/how-to-use-teams).',
  ],
  related: ['how-to-use-teams', 'how-to-set-team-roles-and-work-areas', 'how-to-invite-your-team'],
};


const ROLES = {
  slug: 'how-to-set-team-roles-and-work-areas',
  group: 'grow',
  title: 'How to set roles and work areas for team members',
  description: 'Give each DispatchDesk team member a role, make roles with your own names, turn tools on or off, and set permissions per role or per member. With screenshots.',
  published: '2026-12-23',
  updated: '2026-12-29',
  feature: 'teams',
  appPath: '/app/team',
  appLabel: 'Open Team',
  intro: 'Every team member has a role and a set of tools. The role says what the person does on the team. The tools decide which pages show in their menu: **Leads & sales**, **Dispatch**, or both. Permissions decide what the person may do, such as deleting carriers or seeing the whole team. The owner can also make roles with their own names. You set roles and tools in the **Members** tab of the Team page, and permissions in the **Roles & permissions** tab.',
  lead: 'The orange numbers in each screenshot match the numbered steps above it.',
  steps: [
    {
      title: 'Choose a role',
      body: [
        { p: 'In the left menu, click **Team**. The **Members** table lists everyone on the team.' },
        { ol: [
          'Open the list in the **Role** column of the member you want to change.',
          'Choose **Sales**, **Sales team lead**, **Dispatcher**, **Dispatch team lead** or **Manager**. The change is saved right away. Only the owner sees the two team lead roles and **Manager** in the list.',
          'The **Owner** badge cannot be changed here. To hand the team to someone else, use **Make owner** on their row.',
        ] },
        { img: img('how-to-set-team-roles-and-work-areas', '01-role.jpg', 1280, 738, 'The Members table with the Role list of one member open, showing the roles from Sales to Manager, and the Owner badge marked') },
        { ul: [
          '**Sales** finds and signs carriers. This role starts with the **Leads & sales** tools.',
          '**Sales team lead** leads the salespeople. They see and work the carriers of the members who have the **Leads & sales** tools, and they see those members in the **Overview** tab. This role starts with the **Leads & sales** tools.',
          '**Dispatcher** dispatches signed carriers. This role starts with the **Dispatch** tools.',
          '**Dispatch team lead** leads the dispatchers. They hand signed carriers to dispatchers in the **To assign** tab, they see and work the carriers of the members who have the **Dispatch** tools, and they see those members in the **Overview** tab. This role starts with the **Dispatch** tools.',
          '**Manager** sees the team, assigns carriers, and sets roles, tools and permissions. A manager always has all tools and every permission.',
          '**Owner** is the person who created the team. The owner has all tools and every permission, and can do everything a manager can, plus the owner-only settings.',
        ] },
        { note: 'Changing a role sets the member’s tools back to the ones that role starts with, and removes the permission changes you made for that member. Check the **Tools** and **Permissions** columns after you change a role.' },
      ],
    },
    {
      title: 'Turn tools on or off',
      body: [
        { p: 'The **Tools** column has two chips for every member except the owner and managers. A dark chip is on. Click a chip to turn it on or off. The change is saved right away.' },
        { ol: [
          'The owner and managers show **All tools**. This cannot be changed.',
          'This dispatcher has **Dispatch** on and **Leads & sales** off.',
          'This salesperson has **Leads & sales** on and **Dispatch** off. Click **Dispatch** to give them both.',
          'The note under the table lists what each set of tools holds.',
        ] },
        { img: img('how-to-set-team-roles-and-work-areas', '02-tools.jpg', 1280, 738, 'The Tools column of the Members table with All tools, a dispatcher’s chips, a salesperson’s chips and the note under the table marked') },
        { p: 'Pages that leave the menu when **Leads & sales** is off:' },
        { ul: ['Find leads, Find carriers, New authority and Import CSV', 'Prospecting, Power dialer, Call scripts, Sequences and Opportunities', 'Automations'] },
        { p: 'Pages that leave the menu when **Dispatch** is off:' },
        { ul: ['Today, Brokers, Fleet map, Loads, Invoices and Reports', 'Post trucks, Rate calculator and Dispatch tools'] },
        { p: 'Everyone keeps the shared pages, such as the Dashboard, Carrier check, Carrier list, Market, Pipeline, Follow-ups, Customers, Email and Templates. Everyone also keeps carrier pages, calling, notes and files.' },
      ],
    },
    {
      title: 'See what a salesperson’s menu looks like',
      body: [
        { p: 'This is the menu of a member with only the **Leads & sales** tools. The groups in the menu are closed until you click their name. They are all open in this picture so you can see what is inside.' },
        { ol: [
          'The pages at the top are Dashboard, Carrier list, Sequences, Follow-ups, Pipeline, Customers, Find leads, Team and Team chat. **Today** is missing, because it belongs to the **Dispatch** tools.',
          'The **Leads** group is complete: Find carriers, Carrier check, Market, New authority and Import CSV.',
          'The **Sales** group is complete: Prospecting, Power dialer, Call scripts and Opportunities. There is no **Dispatch** group below it.',
        ] },
        { img: img('how-to-set-team-roles-and-work-areas', '04-sales-menu.jpg', 900, 2284, 'The left menu of a sales member with every group open: the top pages without Today, the Leads group and the Sales group marked, and no Dispatch group') },
        { p: 'In the **Outreach** group this member also has **Automations**.' },
      ],
    },
    {
      title: 'See what a dispatcher’s menu looks like',
      body: [
        { p: 'This is the menu of a member with only the **Dispatch** tools, again with every group open.' },
        { ol: [
          'The pages at the top are Dashboard, Carrier list, Follow-ups, Pipeline, Customers, Today, Team and Team chat. **Sequences** and **Find leads** are missing, because they belong to the **Leads & sales** tools.',
          'The **Leads** group keeps the shared pages only: Carrier check and Market.',
          'The **Dispatch** group is complete: Brokers, Fleet map, Loads, Invoices, Reports, Post trucks, Rate calculator and Dispatch tools.',
        ] },
        { img: img('how-to-set-team-roles-and-work-areas', '05-dispatcher-menu.jpg', 900, 2284, 'The left menu of a dispatcher with every group open: the top pages without Sequences and Find leads, the short Leads group and the full Dispatch group marked, and no Sales group') },
        { p: 'There is no **Sales** group in this menu. Its shared pages, Pipeline, Follow-ups and Customers, sit at the top, and the other pages of that group belong to the **Leads & sales** tools.' },
        { p: 'If a member opens a page that is not turned on for them, for example from an old link, they see a notice instead of the page.' },
        { ol: [
          'The notice names the tools that are off and tells the member to ask their team manager.',
        ] },
        { img: img('how-to-set-team-roles-and-work-areas', '06-not-turned-on.jpg', 1280, 443, 'The notice Dispatch is not turned on for you, shown to a sales member who opened the Loads page') },
      ],
    },
    {
      title: 'Set what each role may do',
      body: [
        { p: 'Every role has its own permissions. The owner sets them once for the whole team.' },
        { ol: [
          'Click the **Roles & permissions** tab. The cards at the top say what each built-in role is for and how many members have it. Below them, **Your roles** lists the roles you made yourself.',
          'The **Owner** and **Manager** columns are always on. They cannot be changed.',
          'Tick or clear a box to turn a permission on or off for a role. The change is saved right away and applies to every member with that role.',
          'The note under the table reminds you where to change one person only.',
        ] },
        { img: img('how-to-set-team-roles-and-work-areas', '08-roles.jpg', 1280, 1611, 'The Roles and permissions tab with the role cards, the Your roles card, the table What each role may do, the Owner and Manager columns and one checkbox marked') },
        { p: 'The permissions come in three groups.' },
        { ul: [
          '**Tools**: **Find leads and import**, **Sequences and automations**, **Invoices** and **Reports**. A member also needs the matching tools, **Leads & sales** or **Dispatch**, in the **Members** tab.',
          '**Carriers and data**: **See all team carriers**, **Change other members\' carriers**, **Delete carriers** and **Export to CSV**.',
          '**Team**: **Invite and remove members**, **Assign signed carriers** and **See team numbers**.',
        ] },
        { p: 'When a permission differs from how the team started, **Back to the defaults** shows at the top of the table. It puts every role back.' },
        { note: 'Only the owner can change this table. A manager can read it.' },
      ],
    },
    {
      title: 'Make your own roles',
      body: [
        { p: 'The built-in roles cover most teams. When you want a role with your own name, such as Closer or Night dispatcher, the owner can make one in the **Roles & permissions** tab.' },
        { ol: [
          'In the **Your roles** card, click **New role**.',
          'Each role shows its name, the built-in role it works like and how many members have it.',
          'The three buttons rename the role, copy it and delete it.',
        ] },
        { img: img('how-to-set-team-roles-and-work-areas', '09-your-roles.jpg', 1280, 322, 'The Your roles card with the New role button, one role and its rename, copy and delete buttons marked') },
        { p: 'A small window opens.' },
        { ol: [
          'Type the **Role name**. It has 2 to 30 characters, and each role needs its own name. You cannot reuse the name of a built-in role.',
          'In **Works like**, choose the built-in role it behaves like: **Sales**, **Sales team lead**, **Dispatcher** or **Dispatch team lead**. This decides which side of the team the role is on, for example who gets signed carriers. You cannot change it later.',
          'Under **Starts with these tools**, click **Leads & sales** or **Dispatch** to choose the tools a person gets with this role.',
          'Click **Create role**.',
        ] },
        { img: img('how-to-set-team-roles-and-work-areas', '10-new-role.jpg', 960, 932, 'The New role window with the Role name field, the Works like list, the tool chips and the Create role button marked') },
        { p: 'The new role starts with what the built-in role may do in your team now. Then set its own permissions.' },
        { ol: [
          'Each of your roles has its own column at the right of the table **What each role may do**.',
          'Tick or clear a box in that column. The change is saved right away and applies to every member with that role.',
        ] },
        { img: img('how-to-set-team-roles-and-work-areas', '11-role-columns.jpg', 1280, 993, 'The table What each role may do with the columns of two own roles and one checkbox marked') },
        { p: 'Give the role to a person in the **Members** tab.' },
        { ol: [
          'Open the list in the **Role** column of the member.',
          'Your roles are listed under **Your roles**, below the built-in roles. Choose one. The member gets its tools and its permissions.',
        ] },
        { img: img('how-to-set-team-roles-and-work-areas', '12-give-role.jpg', 1280, 738, 'The Members table with the Role list of one member open and the group Your roles marked') },
        { ul: [
          'You can also pick one of your roles in the **Role** list when you invite someone.',
          'The copy button makes a new role with the same permissions and tools. Use it to make a second role that differs in one or two boxes.',
          'When you delete a role that members have, **Move them to** asks where they go: another of your roles that works like the same built-in role, or that built-in role. Nobody is left without a role, and they keep their tools and carriers.',
          'A team can have 20 roles of its own. The line under the card shows how many are used.',
        ] },
        { note: 'Only the owner can make, change and delete roles. A manager can give them to members, except roles that work like a team lead and roles that can invite and remove members. Those are the owner’s to give.' },
      ],
    },
    {
      title: 'Change the permissions of one member',
      body: [
        { p: 'You can give one person more or less than their role, without changing the role for everyone else.' },
        { ol: [
          'In the **Members** tab, click **Permissions** in the row of the member. After you change something, the button shows how many permissions differ from the role, for example **1 changed**.',
          'The owner and managers show **Everything**. They have no button.',
        ] },
        { img: img('how-to-set-team-roles-and-work-areas', '03-permissions-button.jpg', 1280, 738, 'The Members table with the Permissions column and one Permissions button marked, and Everything on a manager row') },
        { p: 'A window opens with one switch per permission.' },
        { ol: [
          '**Tools**. A switch is locked when the member does not have the tools it needs. The line under it says which tools.',
          '**Carriers and data**. **Change other members\' carriers** works for the carriers the member can see, so turn on **See all team carriers** too if they should edit the whole team.',
          '**Team**. Only the owner can change **Invite and remove members**.',
          'Click **Done**. Each switch is saved the moment you click it. A permission you changed shows **Changed**, and **Same as** followed by the role name puts the member back on the role.',
        ] },
        { img: img('how-to-set-team-roles-and-work-areas', '07-member-permissions.jpg', 1280, 1532, 'The Permissions window of one member with the Tools, Carriers and data and Team groups and the Done button marked') },
        { ul: [
          'Without **See all team carriers**, a member sees their own carriers and the ones assigned to them. With it, they also see everyone’s entries in the **Activity** tab.',
          'When the owner turns on **Everyone sees all team carriers** in the **Settings** tab, **See all team carriers** is on for everyone and locked.',
          'A member who opens a page they have no permission for sees a notice that names the permission.',
        ] },
      ],
    },
  ],
  goodToKnow: [
    'The owner and managers can change roles and tools. Nobody can change their own role or tools.',
    'Only the owner can make someone a manager or a team lead, change the role of a manager or a team lead, or remove one.',
    'A team lead does not see the carriers of the owner, of a manager or of the other side of the team unless you turn on **See all team carriers** for them, and cannot change roles, tools or team settings.',
    'A member with **Invite and remove members** who is not a manager cannot change roles, tools or permissions.',
    'Permissions are checked on the server. A member without **Delete carriers** or **Export to CSV** is refused even if they try another way.',
    'Members who had the older **Sees team data** or **Manages members** switch turned on keep **See all team carriers** or **Invite and remove members**.',
    'You can turn both chips off for a member. They then keep only the shared pages.',
    'Tools are more than a menu setting. The main tools of a set that is turned off, such as loads, invoices, Find leads and automations, are also refused if the member tries to reach them another way.',
    'A member with the **Sales** role always hands signed carriers to a dispatcher, even with **Dispatch** on. To let someone dispatch the carriers they sign, give them the **Dispatcher** role and turn **Leads & sales** on.',
    'Tools decide who gets signed carriers. Carriers go to members who have **Dispatch** on. See [How to hand signed carriers to a dispatcher](/help/how-to-hand-signed-carriers-to-dispatchers).',
    'If you work alone and are not on a team, you see every page.',
  ],
  related: ['how-to-use-teams', 'how-to-invite-your-team', 'how-to-hand-signed-carriers-to-dispatchers'],
};


const INVITE = {
  slug: 'how-to-invite-your-team',
  group: 'start',
  title: 'How to invite your team',
  description: 'Invite a salesperson, dispatcher or manager to your DispatchDesk team by email, see what they receive, and how they accept the invitation.',
  published: '2026-12-23',
  updated: '2026-12-29',
  feature: 'teams',
  appPath: '/app/team',
  appLabel: 'Open Team',
  intro: 'You add people to your team by email. Each person gets a link, signs in or creates their own DispatchDesk account with that email address, and accepts. This guide shows both sides: what you do, and what the person you invite does.',
  lead: 'The orange numbers in each screenshot match the numbered steps above it.',
  steps: [
    {
      title: 'Send the invitation',
      body: [
        { p: 'In the left menu, click **Team**. If you do not have a team yet, create one first: see [How to set up and manage a team](/help/how-to-use-teams).' },
        { ol: [
          'Stay on the **Members** tab. The **Invite someone** card is at the top.',
          'Type the person’s email address under **Email**. Use the address they will sign in with.',
          'Choose a **Role**: **Sales**, **Sales team lead**, **Dispatcher**, **Dispatch team lead** or **Manager**, or one of the roles you made yourself under **Your roles**. Under the form, **Works in** shows the tools the person starts with. Click **Leads & sales** or **Dispatch** to change them, or turn on both for someone who sells and dispatches. Then click **Send invite**.',
        ] },
        { img: img('how-to-invite-your-team', '01-invite-form.jpg', 1280, 763, 'The Invite someone card on the Team page with the Members tab, the Email field and the open Role list marked') },
        { ul: [
          '**Sales** finds and signs carriers and starts with the Leads & sales tools.',
          '**Dispatcher** dispatches signed carriers and starts with the Dispatch tools.',
          '**Sales team lead** leads the salespeople and **Dispatch team lead** leads the dispatchers. Each sees the carriers and numbers of their own side. Only the owner sees these two choices.',
          '**Manager** sees the team, assigns carriers, and sets roles and tools. Only the owner sees this choice.',
        ] },
        { p: 'You can change the role and the tools later. See [How to set roles and work areas for team members](/help/how-to-set-team-roles-and-work-areas).' },
      ],
    },
    {
      title: 'Copy the link if you want to share it yourself',
      body: [
        { p: 'DispatchDesk emails the invitation to the address you typed. The card also shows the same link, so you can send it in a text or a chat.' },
        { ol: [
          'This line confirms that the email was sent. If the email could not be sent, it says so here, and you share the link yourself.',
          'The invitation link.',
          'Click **Copy** to copy the link.',
        ] },
        { img: img('how-to-invite-your-team', '02-invite-sent.jpg', 1280, 460, 'The Invite someone card after sending, with the Email sent line, the invitation link and the Copy button marked') },
        { note: 'The link is shown only right after you send the invitation. If you lose it, revoke the invitation and send a new one.' },
      ],
    },
    {
      title: 'Follow the invitation until it is accepted',
      body: [
        { p: 'Scroll down to **Pending invitations**, under the Members table.' },
        { ol: [
          'Each invitation shows the email address, the role, who sent it and the day it expires.',
          'Click **Revoke** to cancel an invitation. The link stops working.',
        ] },
        { img: img('how-to-invite-your-team', '03-pending-invitations.jpg', 1280, 178, 'The Pending invitations card with one invitation and its Revoke button marked') },
        { p: 'An invitation works for 7 days. After that the card shows it as expired. Revoke it and send a new one.' },
      ],
    },
    {
      title: 'What the person you invite receives',
      body: [
        { p: 'They get an email with the subject “(your name) invited you to (team name) on DispatchDesk”. It has an **Accept invitation** button and says that the link works for 7 days. The button opens the invitation page.' },
        { p: 'If they are not signed in, the page asks them to sign in first.' },
        { ol: [
          '**Create account** is for a person who is new to DispatchDesk. They must sign up with the invited email address.',
          '**Log in** is for a person who already has an account with that email address.',
        ] },
        { img: img('how-to-invite-your-team', '04-invitation-signed-out.jpg', 1072, 804, 'The invitation page for a signed-out person with the Create account and Log in buttons marked') },
        { p: 'After they sign up or log in, DispatchDesk brings them back to the invitation page.' },
      ],
    },
    {
      title: 'Accept the invitation',
      body: [
        { p: 'Signed in with the invited email address, the page shows the accept button.' },
        { ol: [
          'Who invited them, and the role they will have. Part of the email address is hidden.',
          'They click **Accept invitation**.',
          'The day the invitation expires.',
        ] },
        { img: img('how-to-invite-your-team', '05-accept-invitation.jpg', 1072, 756, 'The invitation page for a signed-in person with the invitation text, the Accept invitation button and the expiry date marked') },
        { p: 'They do not need the link if they already use DispatchDesk with that email address. The invitation also waits on their own **Team** page.' },
        { ol: [
          '**Invitations for you** shows the team, who invited them, the role and the expiry date.',
          'They click **Accept**.',
        ] },
        { img: img('how-to-invite-your-team', '06-invitations-for-you.jpg', 1280, 377, 'The Team page of the invited person with the Invitations for you card and its Accept button marked') },
      ],
    },
    {
      title: 'After they join',
      body: [
        { p: 'The new member lands on the Team page, and you get a notification that they joined.' },
        { ol: [
          'The line under the team name shows the member count and the new member’s role.',
          'The new member is in the **Members** table with the tools their role starts with.',
        ] },
        { img: img('how-to-invite-your-team', '07-joined.jpg', 1280, 900, 'The Team page as the new member sees it, with the line under the team name and their own row in the Members table marked') },
        { p: 'A salesperson starts with the **Leads & sales** tools and a dispatcher with the **Dispatch** tools, so their menu shows only the pages for their job. A manager has all tools.' },
      ],
    },
  ],
  goodToKnow: [
    'The owner, managers and members with the **Invite and remove members** permission can invite people. Only the owner can invite a manager or a team lead.',
    'The invitation is tied to the email address. A person signed in with another address sees a message that asks them to log in with the invited email.',
    'A person can be in one team at a time. Someone who is already in a team has to leave it before they can accept.',
    'There can be one open invitation per email address. To send it again, revoke the open one first.',
    'If your Teams plan has a set number of seats, members and open invitations together cannot go over that number. Revoke an invitation you no longer need to free a seat. Your current plan is on the **Billing** page.',
    'Each person keeps their own DispatchDesk account and password. You never share a login.',
  ],
  related: ['how-to-use-teams', 'how-to-set-team-roles-and-work-areas', 'how-to-hand-signed-carriers-to-dispatchers'],
};


const TEAMS = {
  slug: 'how-to-use-teams',
  group: 'grow',
  title: 'How to set up and manage a team',
  description: 'Create a team in DispatchDesk, manage members, hand signed carriers to dispatchers, read the team numbers and change every team setting.',
  published: '2026-12-23',
  updated: '2026-12-29',
  feature: 'teams',
  appPath: '/app/team',
  appLabel: 'Open Team',
  intro: 'A team puts your salespeople and dispatchers in one CRM. Salespeople sign carriers, the owner or a manager hands them to dispatchers, and you see what everyone did. Each person keeps their own account. This guide goes through the Team page tab by tab.',
  lead: 'The orange numbers in each screenshot match the numbered steps above it.',
  steps: [
    {
      title: 'Create your team',
      body: [
        { p: 'Until you are in a team, the Team page shows a **Create a team** card and your own **Leaderboard**.' },
        { ol: [
          'In the left menu, click **Team**.',
          'Type a **Team name**, for example your company name.',
          'Click **Create team**. You become the owner.',
        ] },
        { img: img('how-to-use-teams', '01-create-team.jpg', 1280, 982, 'The Team page before a team exists, with the Team menu item, the Team name field and the Create team button marked') },
        { p: 'You can be in one team at a time. If someone has invited you to their team, the page shows **Invitations for you** with an **Accept** button instead.' },
      ],
    },
    {
      title: 'Find your way around the Team page',
      body: [
        { p: 'Once the team exists, its name is the page title.' },
        { ol: [
          'The line under the name shows how many members the team has and your own role. On a plan with paid seats it also shows the number of seats.',
          'The yellow bar shows up when signed carriers are waiting for a dispatcher. Click **Assign** to open the list.',
          'The tabs: **Members**, **To assign**, **Overview**, **Roles & permissions**, **Team board**, **Leaderboard**, **Activity** and **Settings**.',
          '**Invite someone** adds a person by email. See [How to invite your team](/help/how-to-invite-your-team).',
        ] },
        { img: img('how-to-use-teams', '02-team-page.jpg', 1280, 900, 'The Team page of an owner with the line under the team name, the yellow bar, the tabs and the Invite someone card marked') },
        { note: '**To assign** and the yellow bar are for the owner, managers and members with the **Assign signed carriers** permission, which the dispatch team lead has from the start. **Overview** is for the owner, managers and members with **See team numbers**, which the two team leads have from the start; a team lead sees only the members of their own side there. **Roles & permissions** is for the owner and managers. Other members do not see these tabs. See [How to set roles and work areas for team members](/help/how-to-set-team-roles-and-work-areas).' },
      ],
    },
    {
      title: 'Manage members',
      body: [
        { p: 'The **Members** table has one row per person, with their name, email address and last login.' },
        { ol: [
          '**Role**: Sales, Sales team lead, Dispatcher, Dispatch team lead or Manager.',
          '**Tools**: click a chip to turn **Leads & sales** or **Dispatch** on or off for that member.',
          '**Permissions**: opens what this member may do. The owner and managers show **Everything**.',
          '**Make owner** hands the team to that member. You confirm with **Transfer ownership** and become a manager.',
          'The bin removes the member from the team.',
        ] },
        { img: img('how-to-use-teams', '03-members.jpg', 1280, 738, 'The Members table with the Role list, the Tools chips, the Permissions button, Make owner and the remove button of one member marked') },
        { p: 'Roles, tools and the two switches have their own guide: [How to set roles and work areas for team members](/help/how-to-set-team-roles-and-work-areas).' },
      ],
    },
    {
      title: 'Remove a member',
      body: [
        { p: 'Click the bin on a member’s row. A window asks you to confirm. The member loses access to the team and its data right away, and gets a notification.' },
        { ol: [
          'Under **Give the carriers they added to**, pick who gets the carriers this person added while in the team. The owner is chosen for you.',
          'Click **Remove**.',
        ] },
        { img: img('how-to-use-teams', '04-remove-member.jpg', 1056, 756, 'The Remove member window with the Give the carriers they added to list and the Remove button marked') },
        { ul: [
          'The carriers move with their loads, documents, deals and open follow-ups.',
          'Carriers the person had before joining, their mailbox and their sequences stay with them.',
          'A carrier that the receiving member already has, with the same DOT or MC number, stays with the person who leaves.',
          'Sequences and scheduled emails between that person and the team’s carriers stop, and load tracking links between them are turned off.',
          'The list shows only when **Work stays with the team when someone leaves** is on in **Settings**. When it is off, their carriers stay with them.',
        ] },
      ],
    },
    {
      title: 'Check pending invitations',
      body: [
        { p: '**Pending invitations** sits under the Members table.' },
        { ol: [
          'Each open invitation shows the email address, the role, who sent it and when it expires.',
          'Click **Revoke** to cancel it.',
        ] },
        { img: img('how-to-use-teams', '05-pending-invitations.jpg', 1280, 204, 'The Pending invitations card with an invitation and its Revoke button marked') },
      ],
    },
    {
      title: 'Hand signed carriers to dispatchers in To assign',
      body: [
        { p: 'When a salesperson signs a carrier, it lands here until you pick a dispatcher.' },
        { ol: [
          'Click the **To assign** tab. The number is how many carriers are waiting.',
          'This line shows how the team hands carriers over: you pick, or dispatchers get them in turn.',
          'Choose a dispatcher for the carrier.',
          'Click **Assign**. The dispatcher and the salesperson both get a notification.',
          '**Handed over in the last 30 days** shows who signed each carrier and who dispatches it now.',
        ] },
        { img: img('how-to-use-teams', '06-to-assign.jpg', 1280, 1002, 'The To assign tab with the waiting carriers, the dispatcher list, the Assign button and the Handed over in the last 30 days card marked') },
        { p: 'The full flow is in [How to hand signed carriers to a dispatcher](/help/how-to-hand-signed-carriers-to-dispatchers).' },
      ],
    },
    {
      title: 'Read the Overview',
      body: [
        { p: 'The **Overview** tab shows what each member did, for sales and for dispatch.' },
        { ol: [
          'Click the **Overview** tab.',
          'Switch between **Last 7 days** and **Last 30 days**. The date the period starts is on the left.',
          'The team totals: **Calls**, **Carriers added**, **Carriers signed**, **Transfers to dispatch**, **Waiting to assign**, **Loads booked** and **Delivered revenue**.',
          '**By member** has one row per person. The left columns are sales numbers: **Calls**, **Added**, **In touch**, **Signed** and **Handed over**. The right columns are dispatch numbers: **Received**, **Carriers dispatched**, **Loads** and **Revenue**.',
        ] },
        { img: img('how-to-use-teams', '07-overview.jpg', 1280, 1352, 'The Overview tab with the period switch, the team totals and the By member table marked') },
        { ul: [
          '**Signed** counts the carriers each person signed in the period.',
          '**Transfers to dispatch**, **Handed over** and **Received** count the signed carriers that went from sales to a dispatcher in the period. **Handed over** is on the row of the person who signed the carrier. **Received** is on the row of the dispatcher who got it.',
          '**Carriers dispatched** counts the active customers assigned to that person right now.',
          '**Revenue** adds up the delivered, invoiced and paid loads that person booked in the period.',
          'Under each name you see the role and when the person was last seen.',
        ] },
      ],
    },
    {
      title: 'Compare activity on the Team board',
      body: [
        { p: 'The **Team board** shows the last 7 days of activity for every member.' },
        { ol: [
          'Click the **Team board** tab.',
          'The columns: **Dials** (calls logged), **Downloaded** (carriers added), **In touch** (calls logged as Interested, Call back, Follow up or Converted, plus emails sent), **Follow-ups** (follow-ups created), **Opps** (new opportunities), **Trials** (trials started) and **Customers** (carriers signed).',
          '**Team total** adds up every column.',
        ] },
        { img: img('how-to-use-teams', '08-team-board.jpg', 1280, 800, 'The Team board tab with the column headings and the Team total row marked') },
      ],
    },
    {
      title: 'See the Leaderboard',
      body: [
        { p: 'The **Leaderboard** shows the same numbers, ranked.' },
        { ol: [
          'Click the **Leaderboard** tab.',
          '**Team** ranks everyone. **Just me** shows only your own numbers.',
          'Choose **Last 7 days** or **Last 30 days**.',
          'The member in first place gets the trophy. Your own row is tinted.',
        ] },
        { img: img('how-to-use-teams', '09-leaderboard.jpg', 1280, 905, 'The Leaderboard tab with the Team and Just me switch, the period list and the first place row marked') },
        { p: 'The rank comes from weighted activity: customers and trials count most, then opportunities, conversations and dials.' },
      ],
    },
    {
      title: 'Follow the team’s Activity',
      body: [
        { p: 'The **Activity** tab is a running list of what the team did, newest first, 25 entries per page.' },
        { ol: [
          'Click the **Activity** tab.',
          'Each entry has a type, what happened, who did it and when. Click the carrier name to open the carrier.',
        ] },
        { img: img('how-to-use-teams', '10-activity.jpg', 1280, 913, 'The Activity tab with the list of team activity and one entry marked') },
        { p: 'A member without the **See all team carriers** permission sees only their own entries, and the card says **Showing your own activity only**.' },
      ],
    },
    {
      title: 'Change the team settings',
      body: [
        { p: 'Open the **Settings** tab. The owner and managers can change settings. Some are for the owner only.' },
        { ol: [
          '**Team name**.',
          '**Carriers sales signs go to**: **The dispatcher I pick (To assign)** or **The next dispatcher in turn**.',
          '**Who sees what**: **Everyone sees all team carriers**, **Managers see every member’s carriers**, and **Show team board and leaderboard to all members**.',
          '**Work stays with the team when someone leaves**: carriers a member added while in the team go to the owner, or to a member you pick, when that person leaves or is removed.',
          'Click **Save settings**. Nothing changes until you do.',
          '**Delete team**, in the **Danger zone** card, is for the owner.',
        ] },
        { img: img('how-to-use-teams', '11-settings.jpg', 1280, 1050, 'The Settings tab with the team name, the handoff choice, the Who sees what switches, Work stays with the team, Save settings and Delete team marked') },
        { ul: [
          'With **Everyone sees all team carriers** off, members see their own carriers and the ones assigned to them. The owner always sees everything.',
          'With **Managers see every member’s carriers** off, a manager who was not given team data before sees only their own carriers and the ones assigned to them.',
          'With **Show team board and leaderboard to all members** off, only the owner and managers see the **Team board** tab and the team Leaderboard. Other members keep the **Leaderboard** tab with their own numbers only.',
          'Only the owner can change **Everyone sees all team carriers**, **Managers see every member’s carriers** and **Work stays with the team when someone leaves**. A manager sees them greyed out.',
        ] },
      ],
    },
    {
      title: 'Delete the team',
      body: [
        { p: 'Only the owner can delete the team. Click **Delete team** in the **Settings** tab.' },
        { ol: [
          'Type the team name exactly as shown.',
          '**Delete team** becomes active when the name matches.',
        ] },
        { img: img('how-to-use-teams', '12-delete-team.jpg', 1056, 632, 'The Delete team window with the field for the team name and the Delete team button marked') },
        { p: 'Deleting the team removes the memberships and the invitations. Each member keeps the carriers they own. A team with a running team subscription cannot be deleted until the subscription is canceled.' },
      ],
    },
    {
      title: 'What other members see',
      body: [
        { p: 'A salesperson or dispatcher sees a shorter Team page.' },
        { ol: [
          'The tabs are **Members**, **Team board**, **Leaderboard**, **Activity** and **Settings**. The Members table is read-only for them. The **Team board** tab is missing when the team board switch is off.',
          'In **Settings** they can click **Leave team**. The card says what happens to their carriers.',
        ] },
        { img: img('how-to-use-teams', '13-member-view.jpg', 1280, 477, 'The Team page of a dispatcher with the shorter tab row and the Leave team button marked') },
        { p: 'The owner cannot leave. To leave, the owner first makes another member the owner with **Make owner**, or deletes the team.' },
      ],
    },
  ],
  goodToKnow: [
    'The owner can do everything. A manager can invite salespeople and dispatchers, set roles and tools, assign carriers, remove salespeople and dispatchers, and change the team name, the handoff choice and the team board switch.',
    'Only the owner can make or remove a manager or a team lead, set **Invite and remove members**, change what each role may do, change who sees what, transfer ownership and delete the team.',
    'When you make someone else the owner, the new owner controls billing and roles.',
    '**Last 7 days** on the Overview and the Team board counts back 7 days from now. It is not the calendar week.',
    'A member who leaves keeps their own account. With **Work stays with the team when someone leaves** on, the carriers they added while in the team go to the owner.',
    'On a Teams plan with a set number of seats, you cannot invite more people than you have seats. To invite more people, revoke an open invitation or remove a member, or contact support to add seats. Your plan is on the **Billing** page. See [the pricing page](/pricing) for the plans.',
  ],
  related: ['how-to-invite-your-team', 'how-to-set-team-roles-and-work-areas', 'how-to-hand-signed-carriers-to-dispatchers', 'how-to-use-team-chat'],
};


const TRAINING = {
  slug: 'how-to-use-training',
  group: 'grow',
  title: 'How to use Training',
  description: 'Take the self-paced dispatch courses inside DispatchDesk: open a course, read the lessons, mark them complete and pick up where you left off.',
  published: '2026-12-23',
  updated: '2026-12-23',
  appPath: '/app/training',
  appLabel: 'Open Training',
  intro: 'Training is a small library of self-paced dispatch courses inside the app. Each course is a list of short written lessons. You read a lesson, mark it complete, and DispatchDesk keeps track of how far you are.',
  lead: 'The orange numbers in each screenshot match the numbered steps above it.',
  steps: [
    {
      title: 'Open Training',
      body: [
        { ol: [
          'In the left menu, click **Grow** to open that group, then click **Training**.',
          'The cards at the top count your progress: **Lessons completed**, **Courses started** and **Courses completed** out of all courses.',
          '**Continue where you left off** shows up once you have started a course and not finished it.',
          '**All courses** lists every course you can take.',
        ] },
        { img: img('how-to-use-training', '01-training-home.jpg', 1280, 1000, 'The Training page with the Training menu item, the three progress cards, the Continue where you left off card and the All courses heading marked') },
      ],
    },
    {
      title: 'Pick a course',
      body: [
        { p: 'Each course is a card under **All courses**. Click a card to open the course.' },
        { ol: [
          'The badges show the topic and the level of the course.',
          'The number of lessons and the total reading time in minutes.',
          'Your progress in this course.',
          'A course you have finished gets a green **Completed** badge.',
        ] },
        { img: img('how-to-use-training', '03-course-cards.jpg', 1280, 615, 'The course cards with the topic and level badges, the lesson count and minutes, the progress bar and a Completed badge marked') },
      ],
    },
    {
      title: 'Look at the course page',
      body: [
        { ol: [
          'The button at the top right opens the first lesson you have not finished. It says **Start course** on a new course and **Continue** once you have completed a lesson.',
          'A green tick marks a lesson you have completed. The time on the right is the length of the lesson.',
          'An empty circle marks a lesson that is still open. Click any lesson to read it. You do not have to go in order.',
          '**Your progress** shows how many lessons of the course you have completed.',
          '**About this course** shows the topic, the level, the number of lessons and the total minutes.',
        ] },
        { img: img('how-to-use-training', '04-course-page.jpg', 1280, 689, 'A course page with the Continue button, a completed lesson, an open lesson, the Your progress card and the About this course card marked') },
        { p: 'A lesson that has a video or a file to download shows a small icon for it in the list.' },
      ],
    },
    {
      title: 'Read a lesson',
      body: [
        { ol: [
          'The links at the top take you back to **Training** or to the course.',
          'Under the title you see which lesson this is and how long it takes.',
          '**Course outline** lists every lesson of the course. The one you are reading is highlighted. Click another lesson to jump to it.',
        ] },
        { img: img('how-to-use-training', '05-lesson.jpg', 1280, 787, 'A lesson page with the links back to Training and the course, the lesson number and length, and the Course outline card marked') },
        { p: 'If a lesson has a video, it plays at the top of the page. If it has a file, a **Download** button sits under the text.' },
      ],
    },
    {
      title: 'Mark the lesson complete',
      body: [
        { p: 'The buttons are at the bottom of every lesson.' },
        { ol: [
          '**Previous** goes back one lesson.',
          '**Complete & continue** marks this lesson as done and opens the next one. On the last lesson of a course the button says **Complete lesson**.',
        ] },
        { img: img('how-to-use-training', '06-complete.jpg', 1280, 438, 'The bottom of a lesson with the Previous and Complete and continue buttons marked') },
        { p: 'Open a lesson you have already completed and the buttons change.' },
        { ol: [
          '**Mark incomplete** takes the lesson off your completed count.',
          '**Next lesson** moves on without changing anything.',
        ] },
        { img: img('how-to-use-training', '07-completed-lesson.jpg', 1280, 438, 'The bottom of a completed lesson with the Mark incomplete and Next lesson buttons marked') },
      ],
    },
    {
      title: 'Pick up where you left off',
      body: [
        { p: 'Next time you open **Training**, the **Continue where you left off** card has your course ready. If you have more than one course in progress, it shows the one you worked on last.' },
        { ol: [
          '**Next** names the first lesson you have not completed.',
          'The bar shows how much of the course is done.',
          'Click **Resume lesson** to open that lesson.',
        ] },
        { img: img('how-to-use-training', '02-resume.jpg', 1280, 256, 'The Continue where you left off card with the next lesson, the progress bar and the Resume lesson button marked') },
      ],
    },
    {
      title: 'Finish a course',
      body: [
        { p: 'When you complete the last open lesson, the course is done. You get a notification that the course is completed, and the course counts under **Courses completed**.' },
        { ol: [
          'The button changes to **Review course**. It opens the first lesson again.',
          '**Your progress** shows 100% and a note that completion is recorded on your training dashboard.',
        ] },
        { img: img('how-to-use-training', '08-course-complete.jpg', 1280, 689, 'A finished course with the Review course button and the Your progress card at 100 percent marked') },
      ],
    },
  ],
  goodToKnow: [
    'Training is self-paced. There are no deadlines, tests or grades, and you can read any lesson as often as you like.',
    'Progress is saved to your own account. On a team, each member has their own progress.',
    'The course list is kept by the DispatchDesk team and can change. If the page says **No courses published yet**, check back later.',
  ],
  related: ['how-to-use-the-community', 'how-to-use-teams'],
};


const COMMUNITY = {
  slug: 'how-to-use-the-community',
  group: 'grow',
  title: 'How to use the Community',
  description: 'Ask questions and share wins with other dispatchers in the DispatchDesk Community: find posts, write your own, comment, reply and report.',
  published: '2026-12-23',
  updated: '2026-12-23',
  appPath: '/app/community',
  appLabel: 'Open the Community',
  intro: 'The Community is a discussion board for dispatchers who use DispatchDesk. You can ask a question, share what worked for you, and answer other people. Posts are sorted into topics such as Prospecting, Brokers and Loads.',
  lead: 'The orange numbers in each screenshot match the numbered steps above it.',
  steps: [
    {
      title: 'Open the Community',
      body: [
        { ol: [
          'In the left menu, click **Grow** to open that group, then click **Community**.',
          '**New post** starts a new discussion.',
          '**Search discussions** looks through the titles and the text of all posts.',
          'The sort list switches between **Newest** and **Most discussed**.',
          'The topics, each with its number of posts. **All topics** shows everything.',
          'Each post shows its topic, title, the first lines, the author, when it was posted and the number of comments. Click the title to open it.',
        ] },
        { img: img('how-to-use-the-community', '01-community.jpg', 1280, 960, 'The Community page with the menu item, the New post button, the search box, the sort list, the topic list and a post marked') },
        { p: 'The list shows 20 posts per page. Use the page buttons under the list to see older ones.' },
      ],
    },
    {
      title: 'Find a discussion',
      body: [
        { p: 'You can combine a search, a sort order and a topic.' },
        { ol: [
          'Type a word in **Search discussions** and press Enter.',
          'Choose **Most discussed** to put the posts with the most comments first.',
          'Click a topic: **General**, **Prospecting**, **Brokers**, **Loads**, **Compliance**, **Tools** or **Wins**.',
          'The list now shows only the posts that match.',
        ] },
        { img: img('how-to-use-the-community', '02-filters.jpg', 1280, 578, 'The Community page filtered to the Brokers topic and sorted by Most discussed, with the search box, the sort list, the topic and the first result marked') },
        { p: 'Your choices are kept in the page address, so you can bookmark a filtered view. If nothing matches, the page says **No discussions found** and offers **Start a discussion**.' },
      ],
    },
    {
      title: 'Write a post',
      body: [
        { p: 'Click **New post**.' },
        { ol: [
          'Give the post a clear **Title**. A question works well.',
          'Pick the **Category** (the topic) that fits best.',
          'Write your text under **Post**.',
          '**Preview** shows how the post will look.',
          'The rules, in one line: be respectful, and no spam, scams or personal data.',
          'Click **Publish post**.',
        ] },
        { img: img('how-to-use-the-community', '03-new-post.jpg', 1280, 845, 'The New post window with the Title, Category and Post fields, the Preview link, the line with the rules and the Publish post button marked') },
        { p: 'The text supports Markdown. For example, two stars around a word make it bold, and a line that starts with a dash becomes a list item.' },
        { ol: [
          'Click **Edit** to go back to writing.',
          'The preview shows the formatted text.',
        ] },
        { img: img('how-to-use-the-community', '04-preview.jpg', 1280, 796, 'The New post window in preview, with the Edit link and the formatted text marked') },
        { note: 'Everyone can read the Community, including people without an account. Do not post phone numbers, email addresses, rate confirmations or anything else that is private to you or your carriers.' },
      ],
    },
    {
      title: 'Edit or delete your own post',
      body: [
        { p: 'After you publish, your post opens.' },
        { ol: [
          '**Community** takes you back to the list.',
          '**Edit** opens the post again. Change the title, topic or text and click **Save changes**.',
          '**Delete** removes the post and all its comments for good. You are asked to confirm first.',
          'You can add a comment to your own post here too.',
        ] },
        { img: img('how-to-use-the-community', '05-your-post.jpg', 1280, 975, 'A post as its author sees it, with the Community link, the Edit and Delete buttons and the comment box marked') },
        { p: 'A post you change more than a minute after posting shows **(edited)** next to the time.' },
      ],
    },
    {
      title: 'Comment and reply',
      body: [
        { p: 'Open any post to read the comments and join in.' },
        { ol: [
          '**Report** flags the post for the moderators. It shows on posts that are not yours.',
          'The number of comments, replies included.',
          'Write in **Add to the discussion…** and click **Comment**.',
          '**Reply** answers one comment.',
          'Type your reply and click **Reply**, or **Cancel** to close the box. Replies sit under the comment they answer.',
          '**Report** flags one comment.',
        ] },
        { img: img('how-to-use-the-community', '06-post-and-comments.jpg', 1280, 1430, 'A post by another member with the Report button, the comment count, the comment box, the Reply button, an open reply box and the Report button of a comment marked') },
        { p: 'The author of the post gets a notification when you comment. When you reply to a comment, the person who wrote that comment gets one too.' },
      ],
    },
    {
      title: 'Edit or delete your own comment',
      body: [
        { p: 'Your own comments have two more buttons.' },
        { ol: [
          '**Edit** lets you change the text. Click **Save** when you are done.',
          '**Delete** removes the comment.',
        ] },
        { img: img('how-to-use-the-community', '07-your-comment.jpg', 1280, 388, 'A comment as its author sees it, with the Edit and Delete buttons marked') },
        { p: 'You are asked to confirm, because a deleted comment cannot be brought back.' },
        { ol: [
          'Click **Delete** to confirm.',
        ] },
        { img: img('how-to-use-the-community', '10-delete-comment.jpg', 1016, 456, 'The Delete comment window with the Delete button marked') },
        { p: 'If other people already replied to your comment, the replies stay and your comment shows as **[deleted]**.' },
      ],
    },
    {
      title: 'Report a post or a comment',
      body: [
        { p: 'If something breaks the rules, click **Report** under the post or the comment.' },
        { ol: [
          'Open **Reason**.',
          'Choose **Spam or advertising**, **Scam or fraud**, **Harassment or abuse**, **Inappropriate content** or **Something else**.',
        ] },
        { img: img('how-to-use-the-community', '08-report.jpg', 1040, 1280, 'The Report post window with the Reason list open and its five reasons marked') },
        { ol: [
          '**Details** is optional. A short note helps the moderators understand the problem.',
          'Click **Submit report**.',
        ] },
        { img: img('how-to-use-the-community', '09-report-details.jpg', 1016, 814, 'The Report post window with the Details field and the Submit report button marked') },
        { p: 'Moderators review the report. You cannot report your own posts or comments. If you report the same thing twice while your first report is still open, DispatchDesk keeps the first one and tells you that you already reported it.' },
      ],
    },
    {
      title: 'Look at a member’s profile',
      body: [
        { p: 'Click an author’s name on a post or a comment to see their profile. The profile is a public page, so it opens without the app menu.' },
        { ol: [
          '**Community** takes you back to the discussions.',
          'The name, the month they joined, their short bio, and how many posts and comments they have written.',
          '**Recent posts** lists their last 10 posts.',
        ] },
        { img: img('how-to-use-the-community', '11-profile.jpg', 1280, 645, 'A member profile with the Community link, the card with the name, bio and counts, and the Recent posts list marked') },
        { p: 'On your own profile you see **Edit your profile**. It opens **Settings**, where you change your name, photo and bio.' },
      ],
    },
  ],
  goodToKnow: [
    'Moderators can pin a post. Pinned posts show a **Pinned** badge and always come first in the list.',
    'Moderators can hide or remove a post that breaks the rules. You get a notification if it happens to your post. You can still see it yourself, marked with a red badge, and a removed post cannot be edited. A comment removed by a moderator shows as **[removed by a moderator]**.',
    'To stop the notifications about replies, turn off **Community replies** under notifications in **Settings**.',
    'You can only edit and delete your own posts and comments.',
    'Reading is open to everyone. Posting, commenting and reporting need you to be signed in.',
  ],
  related: ['how-to-use-training', 'how-to-use-teams'],
};

const CHAT = {
  slug: 'how-to-use-team-chat',
  group: 'grow',
  title: 'How to use team chat',
  description: 'Message your DispatchDesk team inside the CRM: team, sales and dispatch channels, your own groups, private messages, read ticks, last seen and notifications.',
  published: '2026-12-27',
  updated: '2026-12-28',
  feature: 'teams',
  appPath: '/app/chat',
  appLabel: 'Open Team chat',
  intro: 'Team chat lets the people on your team write to each other without leaving DispatchDesk. There is a channel for the whole team, a channel for each side of the team, groups you make yourself, and a private conversation with each member. Ticks show how far each of your messages got. Only members of your team can read the messages.',
  lead: 'The orange numbers in each screenshot match the numbered steps above it.',
  steps: [
    {
      title: 'Open Team chat',
      body: [
        { p: 'Team chat is for teams. The **Team chat** row shows in the left menu as soon as you are on a team. If you are not on one yet, see [How to set up and manage a team](/help/how-to-use-teams).' },
        { ol: [
          'Click **Team chat** in the left menu. A number next to it counts the messages you have not read.',
          'The first channel carries your team name. Everyone on the team reads it.',
          '**Sales** is for the members who have the **Leads & sales** tools. **Dispatch** is for the members who have the **Dispatch** tools. The owner and managers are in both. You see only the channels you are in.',
          '**People** lists your teammates. Click a name to write to that person in private. A green dot on a picture means that person has DispatchDesk open right now.',
          'Click **Turn on notifications** to get a browser notification for new messages. See the last step of this guide.',
        ] },
        { img: img('how-to-use-team-chat', '01-open-team-chat.jpg', 1280, 800, 'The Team chat page with the Team chat row in the left menu, the team channel, the Sales and Dispatch channels, a teammate under People and the Turn on notifications button marked') },
      ],
    },
    {
      title: 'Send a message',
      body: [
        { ol: [
          'Click the channel you want to write in. Its name and who reads it show at the top of the conversation.',
          'Type in the message box at the bottom. Press Shift and Enter together to start a new line.',
          'Click **Send**, or press Enter.',
        ] },
        { img: img('how-to-use-team-chat', '02-send-a-message.jpg', 1280, 800, 'The team channel with a message typed in the message box and the channel, the message box and the Send button marked') },
        { ul: [
          'New messages from your teammates show by themselves within a few seconds. You do not need to reload the page.',
          'A channel with unread messages shows a number on its row, and its name turns bold.',
          'In a long conversation, click **Earlier messages** at the top to load older ones.',
        ] },
      ],
    },
    {
      title: 'Add an emoji or use a shortcut',
      body: [
        { ol: [
          'Click the **Emoji** button, the face to the left of the message box. A list opens with three groups: **Reactions**, **Faces** and **Work**.',
          'Click an emoji. It goes into your message at the place of the cursor. The list stays open, so you can add more. Click anywhere outside the list to close it.',
        ] },
        { img: img('how-to-use-team-chat', '05-emoji.jpg', 1280, 800, 'The message box with the Emoji button and the open emoji list marked') },
        { p: 'A shortcut writes a ready line for you. Type a forward slash or a backslash as the first character of the message.' },
        { ol: [
          'Type `/` in an empty message box. The **Shortcuts** list opens above it.',
          'Keep typing to narrow the list, for example `/on`. Use the up and down arrow keys to move in the list.',
          'Press Enter or Tab, or click the row. The ready line lands in the message box. Nothing is sent yet, so you can change the text.',
          'Press Enter again to send it.',
        ] },
        { img: img('how-to-use-team-chat', '06-shortcuts.jpg', 1280, 800, 'The message box with a slash typed and the Shortcuts list open above it, with the typed slash, the list and one row marked') },
        { ul: [
          'The shortcuts are `/hi`, `/onit`, `/done`, `/thanks`, `/brb`, `/call`, `/signed`, `/assigned`, `/update`, `/eta`, `/booked` and `/delivered`.',
          'A backslash works the same way: `\\thanks` gives the same line as `/thanks`.',
          'Press Esc to close the list and keep what you typed.',
        ] },
      ],
    },
    {
      title: 'Write to one person in private',
      body: [
        { ol: [
          'Click the person under **People**. Their role shows under their name until the first message is sent.',
          'The line at the top starts with **Online** when the person has DispatchDesk open. Otherwise it says when they were last seen, for example "Last seen today at 2:15 PM". The same line says the conversation is private. Only the two of you can read it. The owner and managers cannot.',
          'Type your message and press Enter.',
        ] },
        { img: img('how-to-use-team-chat', '03-private-message.jpg', 1280, 800, 'A private conversation with a teammate, with their row under People, the line with Online or last seen and private at the top and the message box marked') },
      ],
    },
    {
      title: 'Reply to a message',
      body: [
        { ol: [
          'Move the mouse over a message and click the **Reply** arrow at the right end of its row. A line above the message box shows who you are replying to and the start of that message.',
          'Type your answer and press Enter. Your message shows with the quoted message above it, so everyone sees what you answered.',
        ] },
        { img: img('how-to-use-team-chat', '11-reply.jpg', 1280, 800, 'The team channel with the line Replying to a teammate above the message box and the message box marked') },
        { ul: [
          'Click the cross on the line, or press Esc, to cancel the reply and write a normal message.',
          'If the first message is deleted for everyone later, your reply stays and shows **Deleted message** in place of the quote.',
          'While a teammate writes in the conversation you have open, a line above the message box says so, for example "Jordan is typing…". It goes away a few seconds after they stop.',
        ] },
      ],
    },
    {
      title: 'See if your message was read',
      body: [
        { p: 'Each message you send has a tick at the right end of its row.' },
        { ul: [
          'One gray tick: the message is sent.',
          'Two gray ticks: the message is delivered. It reached the open app of everyone in the conversation.',
          'Two blue ticks: the message is read. Everyone in the conversation opened it after you sent the message.',
        ] },
        { ol: [
          'Click the tick of a message to open **Message info**.',
          'The window shows the message, when you sent it, and one row per person: **Read**, **Delivered** or **Not delivered yet**. Under each name you see **Online** or when the person was last seen.',
        ] },
        { img: img('how-to-use-team-chat', '08-message-info.jpg', 1280, 800, 'The Message info window over the team channel, with the message and the row of each person with Read or Delivered marked') },
        { note: 'In a channel or a group the ticks turn blue only when every person in it has read the message. **Message info** shows who has and who has not.' },
      ],
    },
    {
      title: 'Make a group',
      body: [
        { p: 'A group is a conversation for the people you pick, for example the people who work one lane. Any member of the team can make one.' },
        { ol: [
          'Click the **New group** button, the plus sign next to **Channels and groups**. Then type a **Group name**.',
          'Tick the teammates who belong in the group. You are always in it.',
          'Click **Create group**. The group opens, and it shows in the list of every person in it.',
        ] },
        { img: img('how-to-use-team-chat', '09-new-group.jpg', 1280, 800, 'The New group window with the group name, the list of teammates with one ticked and the Create group button marked') },
        { ol: [
          'A group sits under the channels, with a people icon.',
          'Click **Group info** at the top of the conversation to see who is in the group.',
        ] },
        { img: img('how-to-use-team-chat', '10-group.jpg', 1280, 800, 'A group conversation with the group in the list and the Group info button marked') },
        { ul: [
          'Only the people in a group read its messages. The owner and managers do not, unless they are in the group.',
          'The person who made the group can rename it and add or remove people in **Group info**, then click **Save**. The owner and managers can do the same in a group they are in.',
          'Anyone in the group can click **Leave group**. When the last person leaves, the group and its messages are removed.',
          '**Delete group**, then **Delete for everyone**, removes the group and all its messages. This cannot be undone.',
          'A team can have up to 30 groups.',
        ] },
      ],
    },
    {
      title: 'Delete a message',
      body: [
        { p: 'Move the mouse over a message. A bin button shows at the right end of the row. Click it to open the **Delete message** window.' },
        { ol: [
          'Click **Delete for me** to hide the message on your side only. Everyone else still sees it. This works on any message, yours or a teammate’s.',
          'Click **Delete for everyone** to remove the message for all. You can do this with your own message in the first 15 minutes after you send it. It cannot be undone.',
        ] },
        { img: img('how-to-use-team-chat', '04-delete-a-message.jpg', 1280, 800, 'The Delete message window with the Delete for me and Delete for everyone buttons marked') },
        { ul: [
          'After 15 minutes the **Delete for everyone** button no longer shows on your own message. **Delete for me** still works.',
          'The owner and managers see **Delete for everyone** on any message in the team, **Sales** and **Dispatch** channels, with no time limit.',
          'Nobody can delete another person’s message for everyone in a private conversation or in a group.',
          'After someone deletes a message for everyone, it leaves your screen within about half a minute.',
        ] },
      ],
    },
    {
      title: 'See the team numbers in chat',
      body: [
        { p: 'The owner, managers and team leads see a line of numbers above the conversation. Other members do not see it. A sales or dispatch team lead gets the numbers of their own side only.' },
        { ol: [
          'The line covers the last 7 days: carriers **signed**, **transfers to dispatch** and carriers **waiting to assign**. The name next to the cup is the person at the top.',
          'Click **Leaderboard** to open three short lists: **Carriers signed**, **Handed to dispatch** and **Received from sales**. Each list shows up to five people. Click **Hide leaderboard** to close them.',
          'To post the numbers in the conversation, type `/leaderboard`, `/sales` or `/transfers` and press Enter. The numbers land in the message box. Press Enter again to send them.',
        ] },
        { img: img('how-to-use-team-chat', '07-team-numbers.jpg', 1280, 800, 'The team channel as a manager sees it, with the line of numbers, the open leaderboard lists and the message box marked') },
        { ul: [
          'A transfer is a signed carrier that was handed to a dispatcher in the period. See [How to hand signed carriers to dispatchers](/help/how-to-hand-signed-carriers-to-dispatchers).',
          'When nobody signed a carrier in the period, the first list is titled **Dials** and ranks people by the calls they logged.',
          'The numbers refresh every five minutes. The same numbers, with more detail, are on the **Overview** tab of the Team page.',
        ] },
      ],
    },
    {
      title: 'Get a notification for new messages',
      body: [
        { ol: [
          'On the Team chat page, click **Turn on notifications** at the top right.',
          'Your browser asks for permission. Click **Allow**. The button changes to **Notifications are on**.',
        ] },
        { ul: [
          'While DispatchDesk is open in a browser tab, a notification shows when a teammate writes and you are on another page or in another window. It shows who wrote and the start of the message. Click it to open the conversation.',
          'DispatchDesk looks for new messages about every 15 seconds, so a notification can come a few seconds after the message.',
          'To get chat messages while DispatchDesk is closed, turn on push notifications in Settings and keep **Team chat messages** on. See [How to set up notifications](/help/how-to-set-up-notifications).',
          'If you see **Notifications are blocked in this browser**, allow notifications for DispatchDesk in the site settings of your browser, then reload the page.',
        ] },
      ],
    },
  ],
  goodToKnow: [
    'Team chat needs a team. A person who leaves the team or is removed loses the chat at the same moment.',
    'Which side channels you see follows your tools. If a manager turns **Dispatch** on for you on the Team page, the **Dispatch** channel shows for you too.',
    'A message can be up to 2,000 characters long.',
    'Chat does not send email. The number next to **Team chat** in the left menu counts the messages you have not read.',
    'An open conversation shows new messages and new ticks within about two seconds.',
    'After a free trial ends without a plan, you can still read the chat but you cannot send messages.',
    'On a phone, the list of conversations shows first. Tap one to open it, and tap **Back** to return to the list.',
  ],
  related: ['how-to-use-teams', 'how-to-set-team-roles-and-work-areas', 'how-to-invite-your-team'],
};


export const ARTICLES = [INVITE, TRAINING, COMMUNITY, TEAMS, ROLES, HANDOFF, CHAT];
