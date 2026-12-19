import { useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ChevronDown, ImagePlus, Pencil, Trash2 } from 'lucide-react';
import { OrbitMark } from '../components/OrbitMark';
import type { Project } from '../projects';
import { prepareCover } from './cover';
import { projectURL, type Upload } from './github';

type EditorProps = {
  project?: Project;
  cover: string;
  pending: boolean;
  error: string;
  cancel: () => void;
  save: (next: Project, upload?: Upload) => void;
  remove?: () => void;
};

export function Editor({ project, cover, pending, error, cancel, save, remove }: EditorProps) {
  const [title, setTitle] = useState(project?.title ?? '');
  const [link, setLink] = useState(project?.link ?? '');
  const [description, setDescription] = useState(project?.description ?? '');
  const [action, setAction] = useState(project?.action ?? '');
  const [alt, setAlt] = useState(project?.imageAlt ?? '');
  const [upload, setUpload] = useState<Upload>();
  const [processing, setProcessing] = useState(false);
  const [warning, setWarning] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const preview = upload?.preview ?? cover;
  const url = projectURL(link);
  const label = action.trim() || 'View project';

  async function choose(image: File) {
    setProcessing(true);
    setWarning('');
    try {
      setUpload(await prepareCover(image));
      if (alt === project?.imageAlt) setAlt('');
    } catch (err) {
      setWarning((err as Error).message);
    } finally {
      setProcessing(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (processing || pending) return;
    if (!title.trim() || !description.trim()) return setWarning('Add a project name and a description.');
    if (!url) return setWarning('Use a full HTTPS project link without login details.');
    if (!upload && !project) return setWarning('Choose a cover image first.');
    const art = upload
      ? { cover: upload.path, src: upload.path, aspect: 1 }
      : project!;
    setWarning('');
    save({ ...art, title: title.trim(), description: description.trim(), link: url,
      imageAlt: alt.trim() || title.trim() + ' preview', action: label }, upload);
  }

  return (
    <main className="workspace">
      <button className="quiet" type="button" disabled={pending} onClick={cancel}><ArrowLeft /> Projects</button>
      <h1 tabIndex={-1}>{project ? 'Edit project' : 'New project'}</h1>
      <form onSubmit={submit} onChange={() => setWarning('')}>
        <fieldset disabled={pending}>
          <div className="columns">
            <div className="fields">
              <label>Project name
                <input required maxLength={42} value={title} onChange={e => setTitle(e.target.value)} />
              </label>
              <label>Project link
                <input required type="url" maxLength={2048} placeholder="https://" autoCapitalize="off"
                  spellCheck={false} value={link} onChange={e => setLink(e.target.value)} />
              </label>
              <label><span className="between">Description <span className="counter">{description.length} / 180</span></span>
                <textarea required maxLength={180} rows={4} value={description} onChange={e => setDescription(e.target.value)} />
              </label>
              <details>
                <summary>Link text and image description <ChevronDown /></summary>
                <label>Link text
                  <input maxLength={32} placeholder="View project" value={action} onChange={e => setAction(e.target.value)} />
                </label>
                <label>Image description
                  <input maxLength={140} placeholder="Describe the cover" value={alt} onChange={e => setAlt(e.target.value)} />
                </label>
              </details>
            </div>
            <section className="preview" aria-label="Project preview">
              <input hidden ref={file} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Cover image"
                onChange={e => {
                  const image = e.target.files?.[0];
                  if (image) void choose(image);
                  e.target.value = '';
                }} />
              <button type="button" className="cover" disabled={processing} onClick={() => file.current?.click()}
                aria-label={preview ? 'Change cover' : 'Upload cover'}>
                {preview ? <><img src={preview} alt={alt} /><span><Pencil />{processing ? 'Preparing…' : 'Change cover'}</span></>
                  : <><ImagePlus /><strong>{processing ? 'Preparing…' : 'Upload cover'}</strong><small>JPG, PNG or WebP · 20 MB max</small></>}
              </button>
              {(title.trim() || description.trim() || url) && <div className="sample">
                <h2>{title}</h2><p>{description}</p>
                {url && <a href={url} target="_blank" rel="noreferrer"><OrbitMark />{label}</a>}
              </div>}
            </section>
          </div>
          {(warning || error) && <p className="error" role="alert">{warning || error}</p>}
          <div className="form-actions">
            {remove && <button className="quiet danger" type="button" onClick={() => dialog.current?.showModal()}>
              <Trash2 /> Delete
            </button>}
            <button className="quiet" type="button" onClick={cancel}>Cancel</button>
            <button className="primary" type="submit" disabled={processing}>{pending ? 'Publishing…' : project ? 'Publish changes' : 'Publish project'}</button>
          </div>
        </fieldset>
      </form>
      {remove && <dialog ref={dialog} aria-labelledby="confirm">
        <h2 id="confirm">Delete {project!.title}?</h2>
        <p>This will remove the project from your live wheel.</p>
        <div className="form-actions">
          <button className="quiet" onClick={() => dialog.current?.close()}>Cancel</button>
          <button className="primary" onClick={() => { dialog.current?.close(); remove(); }}>Delete project</button>
        </div>
      </dialog>}
    </main>
  );
}
