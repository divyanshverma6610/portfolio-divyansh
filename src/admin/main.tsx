import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowUp, LogOut, Pencil, Plus } from 'lucide-react';
import '@fontsource/fragment-mono/latin-400.css';
import '@fontsource-variable/archivo/wdth.css';
import { OrbitMark } from '../components/OrbitMark';
import { Signature } from '../components/Signature';
import { PROJECTS, type Project } from '../projects';
import { Editor } from './Editor';
import { SignIn } from './SignIn';
import { type Session, type Upload } from './github';
import './admin.css';

function Workspace({ session, signOut }: { session: Session; signOut: () => void }) {
  const [projects, setProjects] = useState(session.projects);
  const [order, setOrder] = useState(projects);
  const [editing, setEditing] = useState<number | null>(null);
  const [localCovers, setLocalCovers] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const sorting = order.some((p, i) => p !== projects[i]);
  const selected = editing === null ? undefined : projects[editing];

  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector('h1')?.focus({ preventScroll: true });
  }, [editing]);
  useEffect(() => {
    if (editing === null && !sorting) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [editing, sorting]);

  function image(project: Project) {
    // The latest commit can be newer than the currently deployed site.
    if (localCovers[project.cover]) return localCovers[project.cover];
    if (PROJECTS.some(p => p.cover === project.cover)) return project.cover;
    return 'https://raw.githubusercontent.com/divyanshverma6610/portfolio-divyansh/' + session.revision + '/public' + project.cover;
  }

  function move(index: number, offset: number) {
    setError('');
    setNotice('');
    const list = [...order];
    list.splice(index + offset, 0, ...list.splice(index, 1));
    setOrder(list);
  }

  function edit(index: number | null) {
    setEditing(index);
    setNotice('');
    setError('');
  }

  async function publish(next: Project[], message: string, upload?: Upload) {
    setPending(true);
    setError('');
    try {
      await session.publish(next, message, upload, selected?.cover);
      if (upload) setLocalCovers(prev => ({ ...prev, [upload.path]: upload.preview }));
      setProjects(next);
      setOrder(next);
      setEditing(null);
      setNotice('Saved to GitHub. The live wheel will update after deployment.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending(false);
    }
  }

  if (editing !== null) return <Editor project={selected} cover={selected ? image(selected) : ''}
    pending={pending} error={error} cancel={() => edit(null)}
    save={(project, upload) => {
      const next = projects.slice();
      next[editing] = project;
      void publish(next, (selected ? 'Update ' : 'Add ') + project.title, upload);
    }}
    remove={selected ? () => {
      void publish(projects.filter(p => p !== selected), 'Remove ' + selected.title);
    } : undefined}
  />;

  return (
    <main className="workspace">
      <div className="between list-heading">
        <h1 tabIndex={-1}>Projects</h1>
        {sorting ? <div className="buttons">
          <button className="quiet" disabled={pending} onClick={() => { setOrder(projects); setError(''); }}>Cancel</button>
          <button className="primary" disabled={pending} onClick={() => publish(order, 'Reorder portfolio projects')}>
            {pending ? 'Publishing…' : 'Publish order'}
          </button>
        </div> : <button className="primary" onClick={() => edit(projects.length)}><Plus /> Add project</button>}
      </div>
      {notice && <p className="notice" role="status">{notice} <a href="/projects" target="_blank" rel="noreferrer">View wheel</a></p>}
      {error && <p className="error" role="alert">{error}</p>}
      {!order.length && <p className="notice">Your wheel is empty. Add a project to get started.</p>}
      <ol className="list" aria-label="Wheel order">
        {order.map((project, i) => <li key={project.cover}>
          <span className="number">{String(i + 1).padStart(2, '0')}</span>
          <img src={image(project)} width="68" height="68" alt="" />
          <div className="name"><h2>{project.title}</h2><small>{new URL(project.link).host}</small></div>
          <div className="tools">
            <button className="icon" aria-label={`Move ${project.title} up`} title="Move up" disabled={pending || !i}
              onClick={() => move(i, -1)}><ArrowUp /></button>
            <button className="icon" aria-label={`Move ${project.title} down`} title="Move down" disabled={pending || i === projects.length - 1}
              onClick={() => move(i, 1)}><ArrowDown /></button>
            {!sorting && <button className="icon" aria-label={`Edit ${project.title}`} title="Edit project"
              onClick={() => edit(i)}><Pencil /></button>}
          </div>
        </li>)}
      </ol>
      <button className="quiet signout" disabled={pending} onClick={signOut}><LogOut /> Sign out</button>
    </main>
  );
}

function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  useEffect(() => {
    const clear = () => setSession(null);
    window.addEventListener('pagehide', clear);
    return () => window.removeEventListener('pagehide', clear);
  }, []);
  return <>
    <header className="between">
      <a href="/" target="_blank" rel="noreferrer" aria-label="Divyansh Verma"><Signature /></a>
      <a href="/projects" target="_blank" rel="noreferrer"><OrbitMark /> View portfolio</a>
    </header>
    {session ? <Workspace session={session} signOut={() => setSession(null)} /> : <SignIn onConnect={setSession} />}
  </>;
}

createRoot(document.getElementById('admin-root')!).render(<Admin />);
