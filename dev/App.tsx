import { useMemo, useState } from "react";
import {
  Boxes,
  FolderKanban,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";

import {
  ActionMenu,
  AppBody,
  AppShell,
  Button,
  CellSelect,
  Checkbox,
  DataTable,
  EmptyState,
  Form,
  IconRail,
  InfoTip,
  Input,
  ListRow,
  LogoMark,
  Modal,
  Panel,
  Pill,
  Progress,
  SegmentedControl,
  Select,
  Skeleton,
  Split,
  SplitButton,
  Stack,
  Stat,
  StatusTag,
  Switch,
  Tabs,
  TextLink,
  ThemeProvider,
  Tooltip,
  TopBar,
  useTheme,
  type Column,
} from "../src/index";

type Row = {
  id: string;
  page: string;
  status: string;
  owner: string;
};

const ROWS: Row[] = [
  { id: "1", page: "/pricing", status: "done", owner: "Ada" },
  { id: "2", page: "/docs/getting-started", status: "running", owner: "Grace" },
  { id: "3", page: "/blog/origin-ui", status: "queued", owner: "Alan" },
  { id: "4", page: "/legal/privacy", status: "failed", owner: "Katherine" },
  { id: "5", page: "/customers", status: "attention", owner: "Margaret" },
];

function PreviewShell() {
  const { effective, preference, setPreference } = useTheme();
  const [email, setEmail] = useState("hello@webstacks.com");
  const [password, setPassword] = useState("secret");
  const [framework, setFramework] = useState("next");
  const [checked, setChecked] = useState(true);
  const [notify, setNotify] = useState(true);
  const [segment, setSegment] = useState<"list" | "grid">("list");
  const [tab, setTab] = useState("overview");
  const [modalOpen, setModalOpen] = useState(false);
  const [choice, setChoice] = useState(true);
  const [cell, setCell] = useState("amber");

  const columns = useMemo<Column<Row>[]>(
    () => [
      { key: "page", header: "Page", value: (row) => row.page, sortable: true, filter: "search" },
      { key: "status", header: "Status", value: (row) => row.status, kind: "pill", sortable: true, filter: "select" },
      { key: "owner", header: "Owner", value: (row) => row.owner, sortable: true },
    ],
    [],
  );

  return (
    <AppShell
      rail={
        <IconRail
          label="Webstacks"
          logo={<LogoMark />}
          items={[
            { id: "home", label: "Overview", href: "#overview", icon: <LayoutDashboard size={18} strokeWidth={1.75} />, active: tab === "overview" },
            { id: "projects", label: "Projects", href: "#projects", icon: <FolderKanban size={18} strokeWidth={1.75} />, active: tab === "projects" },
            { id: "team", label: "Team", href: "#team", icon: <Users size={18} strokeWidth={1.75} /> },
            { id: "library", label: "Library", href: "#library", icon: <Boxes size={18} strokeWidth={1.75} /> },
          ]}
          footer={[
            { id: "settings", label: "Settings", href: "#settings", icon: <Settings size={18} strokeWidth={1.75} /> },
          ]}
        />
      }
    >
      <TopBar
        crumbs={[
          { label: "Webstacks", href: "#", icon: <LogoMark />, iconOnly: true },
          { label: "UI", href: "#" },
          { label: "Preview" },
        ]}
        actions={
          <>
            <SegmentedControl
              label="Theme"
              value={preference === "system" ? effective : preference}
              options={[
                { id: "light", label: "Light" },
                { id: "dark", label: "Dark" },
              ]}
              onChange={(id) => setPreference(id)}
            />
            <ActionMenu
              ariaLabel="Preview actions"
              items={[
                { label: "Use system theme", onClick: () => setPreference("system") },
                { label: "Open modal", onClick: () => setModalOpen(true) },
              ]}
            />
          </>
        }
      />
      <AppBody>
        <Stat
          items={[
            { label: "Pages", value: "128" },
            { label: "Open issues", value: "7" },
            { label: "Coverage", value: "94%" },
            { label: "Templates", value: "18" },
          ]}
        />

        <Split
          aside={
            <>
              <Tabs
                label="Preview sections"
                current={tab}
                onSelect={setTab}
                items={[
                  { id: "overview", label: "Overview", href: "#overview", progress: { done: 3, total: 4 } },
                  { id: "projects", label: "Projects", href: "#projects" },
                  { id: "team", label: "Team", href: "#team" },
                ]}
              />
              <h2 className="m-0 px-3 pt-3 font-sans text-sm font-normal text-primary">Checklist</h2>
              <p className="m-0 px-3 font-sans text-sm font-normal text-secondary">Reusable list rows, pills, and status tags.</p>
              <ListRow
                id="choice-1"
                title="Ship design tokens"
                note="Canonical 3-tier tokens, light and dark."
                checked={choice}
                onCheck={() => setChoice((value) => !value)}
                status={<StatusTag tone="success">Ready</StatusTag>}
                expanded
                onToggle={() => {}}
                detail={{ summary: "Tokens live in primitives.css and semantic.css.", facts: [{ label: "Format", value: "DTCG" }] }}
              />
            </>
          }
        >
          <Panel
            title="Buttons and links"
            description="Pill buttons, boxed fields, and sentence-case labels."
            trailing={<Pill tone="brand">v1.0.0</Pill>}
            action={
              <>
                <Button label="Save" variant="primary" />
                <Button label="Cancel" variant="secondary" />
              </>
            }
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <Button label="Primary" variant="primary" />
              <Button label="Secondary" variant="secondary" />
              <Button label="Ghost" variant="ghost" />
              <Button label="Success" variant="success" size="sm" />
              <Button label="Warning" variant="warning" size="sm" />
              <Button label="Danger" variant="danger" size="sm" />
              <SplitButton
                label="Publish"
                onClick={() => {}}
                menu={[
                  { id: "draft", label: "Save draft", onSelect: () => {} },
                  { id: "schedule", label: "Schedule", onSelect: () => {} },
                ]}
              />
              <Tooltip label="Opens the docs in a new tab">
                <span>
                  <TextLink href="https://www.webstacks.com">webstacks.com</TextLink>
                </span>
              </Tooltip>
              <InfoTip label="Info tips sit next to labels and headings." />
            </div>
          </Panel>

          <Panel title="Form controls" description="Inputs, selects, checkbox, and switch.">
            <Form onSubmit={(event) => event.preventDefault()}>
              <Stack>
                <Input id="email" label="Email" value={email} onChange={setEmail} type="email" />
                <Input id="password" label="Password" value={password} onChange={setPassword} type="password" reveal />
                <Select
                  id="framework"
                  label="Framework"
                  value={framework}
                  onChange={setFramework}
                  options={[
                    { id: "next", label: "Next.js" },
                    { id: "vite", label: "Vite" },
                    { id: "remix", label: "Remix" },
                  ]}
                />
                <Checkbox id="terms" checked={checked} onChange={() => setChecked((value) => !value)} label="Accept terms" />
                <Switch checked={notify} onCheckedChange={setNotify} label="Email notifications" />
                <div>
                  <span className="font-sans text-sm font-normal text-secondary">Cell select</span>
                  <CellSelect
                    ariaLabel="Status"
                    value={cell}
                    onChange={setCell}
                    searchable
                    options={[
                      { id: "amber", label: "Attention", tone: "amber" },
                      { id: "green", label: "Done", tone: "green" },
                      { id: "red", label: "Failed", tone: "red" },
                    ]}
                  />
                </div>
                <SegmentedControl
                  label="View"
                  value={segment}
                  options={[
                    { id: "list", label: "List" },
                    { id: "grid", label: "Grid" },
                  ]}
                  onChange={setSegment}
                />
              </Stack>
            </Form>
          </Panel>
        </Split>

        <Panel title="Progress and loading" trailing={<StatusTag tone="info">Running</StatusTag>}>
          <Progress value={62} max={100} label="Crawl progress" detail="62 of 100 pages" running="https://example.com/docs" />
          <Skeleton lines={3} />
        </Panel>

        <Panel title="Data table" description="Sort, filter, select, and resize columns.">
          <DataTable
            caption="Preview pages"
            columns={columns}
            rows={ROWS}
            rowKey={(row) => row.id}
            enableToolbarControls
            selectable
            showRowNumbers
            bulkActions={[{ id: "archive", label: "Archive", onClick: () => {} }]}
          />
        </Panel>

        <EmptyState
          title="No archived pages"
          body="Archived pages will show up here after you move them out of the live table."
          action={<Button label="Back to pages" variant="secondary" />}
        />
      </AppBody>

      <Modal
        open={modalOpen}
        title="Publish preview"
        description="This modal uses the Origin dialog primitive."
        footnote="Press Escape to close."
        onClose={() => setModalOpen(false)}
      >
        <div className="flex items-center gap-1.5">
          <Button label="Confirm" variant="primary" onClick={() => setModalOpen(false)} />
          <Button label="Cancel" variant="ghost" onClick={() => setModalOpen(false)} />
        </div>
      </Modal>
    </AppShell>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PreviewShell />
    </ThemeProvider>
  );
}
