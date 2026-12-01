import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown, ArrowLeft, ArrowUp, BriefcaseBusiness, Check, ChevronRight, Eye, EyeOff, GraduationCap, LayoutDashboard, PanelsTopLeft, Pencil, Send,
  LogOut, Mail, Plus, RotateCcw, Save, ShieldCheck, Sparkles, Trash2, UserRound,
  Wrench, FolderKanban, Award, LoaderCircle,
} from 'lucide-react';
import { usePortfolio } from '../context/usePortfolio';
import { normalizeSectionSettings, PORTFOLIO_SECTIONS } from '../data/portfolioData';
import { readApiJson } from '../lib/api';
import './Admin.css';

const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'sections', label: 'Page sections', icon: PanelsTopLeft },
  { id: 'profile', label: 'Profile & hero', icon: UserRound },
  { id: 'about', label: 'About me', icon: Sparkles },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'experience', label: 'Experience', icon: BriefcaseBusiness },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'contact', label: 'Contact details', icon: Mail },
];

const COLLECTIONS = {
  experience: {
    title: 'Experience',
    singular: 'position',
    fields: [
      { key: 'title', label: 'Job title', required: true },
      { key: 'company', label: 'Company', required: true },
      { key: 'period', label: 'Period' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'image', label: 'Position image', type: 'image' },
      { key: 'side', label: 'Timeline side', type: 'select', options: ['left', 'right'] },
    ],
  },
  projects: {
    title: 'Projects',
    singular: 'project',
    fields: [
      { key: 'title', label: 'Project name', required: true },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'tech', label: 'Technologies (one per line)', type: 'array' },
      { key: 'github', label: 'Source code URL' },
      { key: 'live', label: 'Live demo URL' },
      { key: 'image', label: 'Project image', type: 'image' },
    ],
  },
  education: {
    title: 'Education',
    singular: 'education item',
    fields: [
      { key: 'degree', label: 'Degree or qualification', required: true },
      { key: 'institution', label: 'Institution', required: true },
      { key: 'period', label: 'Period' },
      { key: 'icon', label: 'Timeline icon', type: 'select', options: ['graduation', 'book', 'award'] },
      { key: 'image', label: 'Institution image', type: 'image' },
    ],
  },
  certificates: {
    title: 'Certificates',
    singular: 'certificate',
    fields: [
      { key: 'title', label: 'Certificate name', required: true },
      { key: 'issuer', label: 'Issuer', required: true },
      { key: 'date', label: 'Date' },
      { key: 'image', label: 'Certificate preview image', type: 'image' },
      { key: 'link', label: 'Certificate document URL or asset path' },
    ],
  },
};

const PROFILE_FIELDS = [
  { key: 'name', label: 'Full name', required: true },
  { key: 'brand', label: 'Navbar brand name', required: true },
  { key: 'roles', label: 'Rotating roles (one per line)', type: 'array' },
  { key: 'intro', label: 'Hero introduction', type: 'textarea' },
  { key: 'resume', label: 'Resume URL or asset path' },
  { key: 'github', label: 'GitHub profile URL' },
  { key: 'githubCount', label: 'GitHub projects stat' },
  { key: 'linkedin', label: 'LinkedIn profile URL' },
  { key: 'linkedinCount', label: 'LinkedIn connections stat' },
];

const ABOUT_FIELDS = [
  { key: 'image', label: 'Profile image', type: 'image' },
  { key: 'paragraphs', label: 'About paragraphs (separate with a blank line)', type: 'paragraphs' },
];

const CONTACT_FIELDS = [
  { key: 'location', label: 'Location' },
  { key: 'email', label: 'Email address', required: true },
  { key: 'phone', label: 'Phone display text' },
  { key: 'phoneLink', label: 'Phone number for links' },
  { key: 'whatsapp', label: 'WhatsApp number (international format)' },
];

function toInputValue(field, value) {
  if (field.type === 'array') return Array.isArray(value) ? value.join('\n') : '';
  if (field.type === 'paragraphs') return Array.isArray(value) ? value.join('\n\n') : '';
  return value ?? '';
}

function fromInputValue(field, value) {
  if (field.type === 'array') return value.split('\n').map((item) => item.trim()).filter(Boolean);
  if (field.type === 'paragraphs') return value.split(/\n\s*\n/).map((item) => item.trim()).filter(Boolean);
  return value;
}

function ImageUploadField({ value, onChange, label }) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const allowedTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif'];
    if (!allowedTypes.includes(file.type)) {
      setError('Choose a PNG, JPEG, GIF, WebP, or AVIF image.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('Images must be no larger than 3 MB.');
      return;
    }

    setIsUploading(true);
    setError('');
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Could not read the selected image.'));
        reader.readAsDataURL(file);
      });
      const response = await fetch('/api/upload-image', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentType: file.type, data: dataUrl.split(',')[1] }),
      });
      const result = await readApiJson(response);
      if (!response.ok) throw new Error(result.error || 'Could not upload the image.');
      onChange(result.url);
    } catch (uploadError) {
      console.error('Unable to upload portfolio image:', uploadError);
      setError(uploadError.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="admin-image-upload">
      {value && <img className="admin-image-preview" src={value} alt={`${label} preview`} />}
      <div className="admin-image-upload-actions">
        <label className="admin-button admin-button-quiet admin-image-upload-button">
          {isUploading ? <LoaderCircle className="admin-spinner" size={15} /> : <Plus size={15} />}
          {isUploading ? 'Uploading…' : value ? 'Replace image' : 'Choose image'}
          <input
            type="file"
            accept="image/png,image/jpeg,image/gif,image/webp,image/avif"
            onChange={handleFileChange}
            disabled={isUploading}
            hidden
          />
        </label>
        {value && <button className="admin-button admin-button-quiet" type="button" onClick={() => { onChange(''); setError(''); }}>Remove image</button>}
      </div>
      <span className="admin-image-help">PNG, JPEG, GIF, WebP, or AVIF · max 3 MB</span>
      {error && <span className="admin-error" role="alert">{error}</span>}
    </div>
  );
}

function RecordForm({ fields, initialValue, onSave, onCancel }) {
  const [values, setValues] = useState(() => Object.fromEntries(
    fields.map((field) => [field.key, toInputValue(field, initialValue[field.key])]),
  ));
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    const requiredField = fields.find((field) => field.required && !String(values[field.key] || '').trim());
    if (requiredField) {
      setError(`${requiredField.label} is required.`);
      return;
    }
    const result = Object.fromEntries(fields.map((field) => [field.key, fromInputValue(field, values[field.key])]));
    try {
      await onSave({ ...initialValue, ...result });
      setError('');
    } catch (saveError) {
      setError(`Could not save changes: ${saveError.message}`);
    }
  };

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <div className="admin-form-grid">
        {fields.map((field) => (
          <div className={`admin-field ${field.type === 'image' || field.type === 'textarea' || field.type === 'array' || field.type === 'paragraphs' ? 'admin-field-wide' : ''}`} key={field.key}>
            <span>{field.label}{field.required && <span className="admin-required"> *</span>}</span>
            {field.type === 'image' ? (
              <ImageUploadField
                label={field.label}
                value={values[field.key]}
                onChange={(value) => setValues({ ...values, [field.key]: value })}
              />
            ) : field.type === 'select' ? (
              <select value={values[field.key]} onChange={(event) => setValues({ ...values, [field.key]: event.target.value })}>
                {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            ) : field.type === 'textarea' || field.type === 'array' || field.type === 'paragraphs' ? (
              <textarea
                rows={field.type === 'paragraphs' || field.key === 'description' ? 5 : 3}
                value={values[field.key]}
                onChange={(event) => setValues({ ...values, [field.key]: event.target.value })}
              />
            ) : (
              <input
                type={field.key.toLowerCase().includes('email') ? 'email' : 'text'}
                value={values[field.key]}
                onChange={(event) => setValues({ ...values, [field.key]: event.target.value })}
              />
            )}
          </div>
        ))}
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <div className="admin-form-actions">
        <button className="admin-button admin-button-primary" type="submit"><Save size={16} /> Save draft</button>
        {onCancel && <button className="admin-button admin-button-quiet" type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

function CollectionEditor({ section, records, onChange }) {
  const config = COLLECTIONS[section];
  const [activeIndex, setActiveIndex] = useState(records.length ? 0 : -1);
  const [isAdding, setIsAdding] = useState(false);
  const [saveError, setSaveError] = useState('');
  const currentIndex = activeIndex >= records.length ? records.length - 1 : activeIndex;
  const current = isAdding ? Object.fromEntries(config.fields.map((field) => [field.key, field.options?.[0] || ''])) : records[currentIndex];

  const addRecord = () => {
    setActiveIndex(records.length);
    setIsAdding(true);
  };

  const saveRecord = async (record) => {
    const next = [...records];
    if (isAdding) {
      next.push(record);
    } else {
      next[currentIndex] = record;
    }
    try {
      await onChange(next);
      setSaveError('');
    } catch (error) {
      setSaveError(error.message);
      throw error;
    }
    if (isAdding) setActiveIndex(next.length - 1);
    setIsAdding(false);
  };

  const deleteRecord = async () => {
    if (!window.confirm(`Delete this ${config.singular}?`)) return;
    const next = records.filter((_, index) => index !== currentIndex);
    try {
      await onChange(next);
      setSaveError('');
    } catch (error) {
      setSaveError(error.message);
      return;
    }
    setActiveIndex(next.length ? Math.min(currentIndex, next.length - 1) : -1);
    setIsAdding(false);
  };

  return (
    <div className="admin-collection-layout">
      <aside className="admin-record-list">
        <button type="button" className="admin-button admin-button-primary admin-add-button" onClick={addRecord}>
          <Plus size={16} /> Add {config.singular}
        </button>
        {records.map((record, index) => (
          <button
            type="button"
            className={`admin-record-option ${!isAdding && index === currentIndex ? 'is-selected' : ''}`}
            key={`${record.title || record.degree || record.company}-${index}`}
            onClick={() => { setActiveIndex(index); setIsAdding(false); }}
          >
            <span>{record.title || record.degree || record.company || `Item ${index + 1}`}</span>
            <ChevronRight size={16} />
          </button>
        ))}
        {!records.length && <p className="admin-muted admin-empty-list">No entries yet. Add your first one.</p>}
      </aside>
      <div className="admin-panel admin-record-form">
        <div className="admin-panel-heading">
          <div>
            <span className="admin-eyebrow">{isAdding ? 'NEW ENTRY' : 'CONTENT EDITOR'}</span>
            <h2>{isAdding ? `Add ${config.singular}` : current ? `Edit ${config.singular}` : `No ${config.title.toLowerCase()} selected`}</h2>
          </div>
          {!isAdding && current && (
            <button type="button" className="admin-icon-button admin-danger-button" aria-label={`Delete ${config.singular}`} onClick={deleteRecord}>
              <Trash2 size={17} />
            </button>
          )}
        </div>
        {saveError && <p className="admin-error" role="alert">Could not save changes: {saveError}</p>}
        {current && <RecordForm key={`${section}-${isAdding ? 'new' : currentIndex}`} fields={config.fields} initialValue={current} onSave={saveRecord} onCancel={isAdding ? () => setIsAdding(false) : undefined} />}
      </div>
    </div>
  );
}

function SkillsEditor({ categories, onChange }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAdding, setIsAdding] = useState(false);
  const index = activeIndex >= categories.length ? categories.length - 1 : activeIndex;
  const category = isAdding ? { title: '', icon: 'code', skills: [] } : categories[index];
  const [title, setTitle] = useState(category?.title || '');
  const [icon, setIcon] = useState(category?.icon || 'code');
  const [skills, setSkills] = useState(() => category?.skills || []);
  const [saveError, setSaveError] = useState('');

  const selectCategory = (nextIndex) => {
    const nextCategory = categories[nextIndex];
    setActiveIndex(nextIndex);
    setIsAdding(false);
    setTitle(nextCategory?.title || '');
    setIcon(nextCategory?.icon || 'code');
    setSkills(nextCategory?.skills || []);
  };

  const addCategory = () => {
    setActiveIndex(categories.length);
    setIsAdding(true);
    setTitle('');
    setIcon('code');
    setSkills([]);
  };

  const save = async (event) => {
    event.preventDefault();
    const parsedSkills = skills
      .map((skill) => ({ ...skill, name: skill.name.trim() }))
      .filter((skill) => skill.name);
    const categoryData = { title: title.trim(), icon, skills: parsedSkills };
    if (!categoryData.title) return;
    const next = [...categories];
    if (isAdding) {
      next.push(categoryData);
      setActiveIndex(next.length - 1);
    } else {
      next[index] = categoryData;
    }
    try {
      await onChange(next);
      setSaveError('');
    } catch (error) {
      setSaveError(`Could not save changes: ${error.message}`);
      return;
    }
    setIsAdding(false);
  };

  const remove = async () => {
    if (!window.confirm('Delete this skill category and all of its skills?')) return;
    const next = categories.filter((_, itemIndex) => itemIndex !== index);
    try {
      await onChange(next);
      setSaveError('');
    } catch (error) {
      setSaveError(`Could not save changes: ${error.message}`);
      return;
    }
    selectCategory(Math.max(0, Math.min(index, next.length - 1)));
  };

  return (
    <div className="admin-collection-layout">
      <aside className="admin-record-list">
        <button type="button" className="admin-button admin-button-primary admin-add-button" onClick={addCategory}><Plus size={16} /> Add category</button>
        {categories.map((item, itemIndex) => (
          <button type="button" className={`admin-record-option ${!isAdding && itemIndex === index ? 'is-selected' : ''}`} key={`${item.title}-${itemIndex}`} onClick={() => selectCategory(itemIndex)}>
            <span>{item.title}</span><ChevronRight size={16} />
          </button>
        ))}
      </aside>
      <form className="admin-panel admin-record-form admin-form" onSubmit={save}>
        <div className="admin-panel-heading">
          <div><span className="admin-eyebrow">SKILLS MANAGER</span><h2>{isAdding ? 'New skill category' : 'Edit skill category'}</h2></div>
          {!isAdding && category && <button type="button" className="admin-icon-button admin-danger-button" aria-label="Delete category" onClick={remove}><Trash2 size={17} /></button>}
        </div>
        {saveError && <p className="admin-error" role="alert">{saveError}</p>}
        <div className="admin-form-grid">
          <label className="admin-field"><span>Category name</span><input value={title} onChange={(event) => setTitle(event.target.value)} required /></label>
          <label className="admin-field"><span>Category icon</span><select value={icon} onChange={(event) => setIcon(event.target.value)}><option value="monitor">Monitor</option><option value="code">Code</option><option value="tools">Tools</option></select></label>
          <div className="admin-field admin-field-wide">
            <span>Skills</span>
            <div className="admin-skill-editor">
              {skills.map((skill, skillIndex) => (
                <div className="admin-skill-row" key={`${skill.name}-${skillIndex}`}>
                  <label className="admin-field">
                    <span>Skill name</span>
                    <input
                      value={skill.name}
                      onChange={(event) => setSkills(skills.map((item, itemIndex) => itemIndex === skillIndex ? { ...item, name: event.target.value } : item))}
                    />
                  </label>
                  <div className="admin-field">
                    <span>Skill icon</span>
                    <ImageUploadField
                      label={`${skill.name || 'Skill'} icon`}
                      value={skill.icon}
                      onChange={(value) => setSkills(skills.map((item, itemIndex) => itemIndex === skillIndex ? { ...item, icon: value } : item))}
                    />
                  </div>
                  <label className="admin-skill-invert"><input type="checkbox" checked={Boolean(skill.invert)} onChange={(event) => setSkills(skills.map((item, itemIndex) => itemIndex === skillIndex ? { ...item, invert: event.target.checked } : item))} /> Invert icon in dark mode</label>
                  <button type="button" className="admin-icon-button admin-danger-button" aria-label={`Remove ${skill.name || 'skill'}`} onClick={() => setSkills(skills.filter((_, itemIndex) => itemIndex !== skillIndex))}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
            <button type="button" className="admin-button admin-button-quiet" onClick={() => setSkills([...skills, { name: '', icon: '', invert: false }])}><Plus size={15} /> Add skill</button>
          </div>
        </div>
        <div className="admin-form-actions"><button className="admin-button admin-button-primary" type="submit"><Save size={16} /> Save draft</button></div>
      </form>
    </div>
  );
}

function SectionManager({ value, onChange, onEditContent }) {
  const settings = normalizeSectionSettings(value);
  const activeSections = settings.filter(({ enabled }) => enabled);
  const hiddenSections = settings.filter(({ enabled }) => !enabled);
  const sectionLabel = (id) => PORTFOLIO_SECTIONS.find((section) => section.id === id)?.label || id;

  const reorder = (sectionId, direction) => {
    const reordered = [...activeSections];
    const index = reordered.findIndex((section) => section.id === sectionId);
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= reordered.length) return;
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
    onChange([...reordered, ...hiddenSections]);
  };

  const hideSection = (sectionId) => {
    onChange([
      ...activeSections.filter((section) => section.id !== sectionId),
      ...hiddenSections,
      { id: sectionId, enabled: false },
    ]);
  };

  const restoreSection = (sectionId) => {
    onChange([
      ...activeSections,
      { id: sectionId, enabled: true },
      ...hiddenSections.filter((section) => section.id !== sectionId),
    ]);
  };

  return (
    <div className="admin-panel admin-section-manager">
      <div className="admin-panel-heading">
        <div><span className="admin-eyebrow">PUBLIC PAGE</span><h2>Manage sections</h2><p>Reorder sections, hide them from the site, or add hidden sections back. Their content remains in its editor.</p></div>
        <span className="admin-total-pill">{activeSections.length} visible</span>
      </div>
      <div className="admin-section-control-list">
        {activeSections.map((section, index) => (
          <article className="admin-section-control-row" key={section.id}>
            <span className="admin-section-control-index">{String(index + 1).padStart(2, '0')}</span>
            <div className="admin-section-control-copy"><h3>{sectionLabel(section.id)}</h3><span>Visible on the public site</span></div>
            <div className="admin-section-control-actions">
              <button type="button" className="admin-icon-button" aria-label={`Move ${sectionLabel(section.id)} up`} disabled={index === 0} onClick={() => reorder(section.id, -1)}><ArrowUp size={16} /></button>
              <button type="button" className="admin-icon-button" aria-label={`Move ${sectionLabel(section.id)} down`} disabled={index === activeSections.length - 1} onClick={() => reorder(section.id, 1)}><ArrowDown size={16} /></button>
              <button type="button" className="admin-button admin-button-quiet" onClick={() => onEditContent(section.id)}><Pencil size={14} /> Edit content</button>
              <button type="button" className="admin-button admin-button-quiet" onClick={() => hideSection(section.id)}><EyeOff size={14} /> Remove</button>
            </div>
          </article>
        ))}
      </div>
      {hiddenSections.length > 0 && (
        <div className="admin-section-available">
          <div className="admin-section-available-heading"><h3>Hidden sections</h3><span>Adding a section keeps its saved content.</span></div>
          <div className="admin-section-available-list">
            {hiddenSections.map((section) => (
              <button type="button" className="admin-button admin-button-quiet" key={section.id} onClick={() => restoreSection(section.id)}><Eye size={14} /> Add {sectionLabel(section.id)}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AdminLogin({ error, onError, onAuthenticated }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    onError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const result = await readApiJson(response);
      if (!response.ok) onError(result.error || 'Unable to sign in.');
      else onAuthenticated(result.email);
    } catch (signInError) {
      console.error('Unable to sign in to portfolio admin:', signInError);
      const isConnectionError = signInError instanceof TypeError;
      onError(isConnectionError
        ? `Sign in failed: ${signInError.message}. Make sure the API server is running.`
        : signInError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-login-shell">
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <Link to="/" className="admin-brand"><span className="admin-brand-mark">AI</span><span>Amaan<span className="admin-brand-dot">.</span><small>SECURE ADMIN</small></span></Link>
        <div className="admin-login-icon"><ShieldCheck size={24} /></div>
        <span className="admin-eyebrow">PORTFOLIO MANAGEMENT</span>
        <h1>Admin sign in</h1>
        <p>Use the single admin email and password configured for this deployment.</p>
        <label className="admin-field"><span>Email</span><input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label className="admin-field"><span>Password</span><input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <button className="admin-button admin-button-primary admin-login-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? <LoaderCircle className="admin-spinner" size={17} /> : <ShieldCheck size={17} />}
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
        <Link to="/" className="admin-login-back"><ArrowLeft size={15} /> Back to portfolio</Link>
      </form>
    </div>
  );
}

function Admin() {
  const [authStatus, setAuthStatus] = useState('loading');
  const [session, setSession] = useState(null);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      try {
        const response = await fetch('/api/auth/session', { credentials: 'same-origin' });
        const result = await readApiJson(response);
        if (!active) return;
        if (!response.ok) throw new Error(result.error || 'Could not check the login session.');
        if (!result.configured) {
          setAuthStatus('unconfigured');
          return;
        }
        if (result.authenticated) {
          setSession({ email: result.email });
          setAuthStatus('authorized');
          return;
        }
        setAuthStatus('signed-out');
      } catch (error) {
        if (!active) return;
        console.error('Unable to check portfolio admin session:', error);
        setAuthError(`Admin API unavailable: ${error.message}`);
        setAuthStatus('error');
      }
    };

    void checkSession();
    return () => { active = false; };
  }, []);

  if (authStatus === 'unconfigured') {
    return (
      <div className="admin-login-shell">
        <div className="admin-login-card">
          <div className="admin-login-icon"><ShieldCheck size={24} /></div>
          <span className="admin-eyebrow">SETUP REQUIRED</span>
          <h1>Configure secure sign in</h1>
          <p>Set <code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD</code>, <code>ADMIN_SESSION_SECRET</code>, and <code>SUPABASE_SERVICE_ROLE_KEY</code> in the server environment. Keep these server-only secrets out of all <code>VITE_</code> variables.</p>
          <Link to="/" className="admin-login-back"><ArrowLeft size={15} /> Back to portfolio</Link>
        </div>
      </div>
    );
  }

  if (authStatus === 'loading') {
    return <div className="admin-auth-loading"><LoaderCircle className="admin-spinner" size={24} /> Verifying admin access…</div>;
  }

  if (authStatus !== 'authorized') {
    return <AdminLogin
      error={authError}
      onError={setAuthError}
      onAuthenticated={(authenticatedEmail) => {
        setSession({ email: authenticatedEmail });
        setAuthStatus('authorized');
      }}
    />;
  }

  return <AdminDashboard session={session} onSignedOut={() => { setSession(null); setAuthStatus('signed-out'); }} />;
}

function AdminDashboard({ session, onSignedOut }) {
  const { adminData: data, storageError, adminContentLoading, loadAdminDraft, updateSection, resetPortfolio, publishPortfolio } = usePortfolio();
  const [activeSection, setActiveSection] = useState('overview');
  const [actionError, setActionError] = useState('');
  const [publishStatus, setPublishStatus] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const selectedSection = SECTIONS.find((section) => section.id === activeSection);
  const totalItems = useMemo(() => ['skills', 'experience', 'projects', 'education', 'certificates'].reduce(
    (total, section) => total + (data[section] || []).length,
    0,
  ), [data]);

  useEffect(() => {
    void loadAdminDraft().catch(() => {});
  }, [loadAdminDraft]);

  const saveSection = async (section, value) => {
    await updateSection(section, value);
    setPublishStatus('Draft saved. Public site unchanged.');
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    setActionError('');
    try {
      await publishPortfolio();
      setPublishStatus('Published to the public site.');
    } catch (error) {
      setActionError(`Could not publish changes: ${error.message}`);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleSignOut = async () => {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
      if (!response.ok) throw new Error('The server could not end this session.');
      onSignedOut();
    } catch (error) {
      setActionError(`Could not sign out: ${error.message}`);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Restore all original portfolio content? This replaces your saved changes.')) return;
    try {
      await resetPortfolio();
      setPublishStatus('Original content saved as a draft. Public site unchanged.');
      setActionError('');
    } catch (error) {
      setActionError(`Could not restore original content: ${error.message}`);
    }
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand"><span className="admin-brand-mark">AI</span><span>Amaan<span className="admin-brand-dot">.</span><small>PORTFOLIO CMS</small></span></Link>
        <div className="admin-menu-label">WORKSPACE</div>
        <nav className="admin-nav" aria-label="Admin sections">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button type="button" key={id} onClick={() => setActiveSection(id)} className={`admin-nav-link ${id === activeSection ? 'is-active' : ''}`}>
              <Icon size={18} /><span>{label}</span>{id === activeSection && <span className="admin-nav-indicator" />}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <Link to="/" className="admin-back-link"><ArrowLeft size={16} /> View portfolio</Link>
          <p>Drafts save privately until published.</p>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div><span className="admin-eyebrow">PORTFOLIO MANAGEMENT</span><h1>{selectedSection.label}</h1></div>
          <div className="admin-topbar-right">
            <span className="admin-save-status"><span className="admin-status-dot" /> Draft mode</span>
            <button type="button" className="admin-button admin-button-primary" onClick={handlePublish} disabled={isPublishing || adminContentLoading}>
              <Send size={15} /> {isPublishing ? 'Publishing…' : 'Publish changes'}
            </button>
            <span className="admin-user-email">{session.email}</span>
            <button type="button" className="admin-button admin-button-quiet admin-signout-button" onClick={handleSignOut}><LogOut size={15} /> Sign out</button>
            <Link to="/" className="admin-button admin-button-quiet admin-view-button"><ArrowLeft size={15} /> View site</Link>
          </div>
        </header>

        {actionError && <div className="admin-alert" role="alert">{actionError}</div>}
        {storageError && <div className="admin-alert" role="alert">{storageError}</div>}
        {publishStatus && <div className="admin-publish-status" role="status">{publishStatus}</div>}

        {adminContentLoading ? (
          <div className="admin-auth-loading"><LoaderCircle className="admin-spinner" size={22} /> Loading saved portfolio content…</div>
        ) : activeSection === 'overview' ? (
          <>
            <section className="admin-welcome">
              <div><span className="admin-eyebrow">YOUR CONTENT, ONE PLACE</span><h2>Welcome back, {data.profile.name.split(' ')[0]}.</h2><p>Saved edits stay private until you publish them.</p></div>
              <div className="admin-welcome-art"><div className="admin-art-ring" /><Sparkles size={30} /></div>
            </section>
            <section className="admin-stats-grid" aria-label="Portfolio content totals">
              {[
                ['Projects', data.projects.length, FolderKanban],
                ['Experience', data.experience.length, BriefcaseBusiness],
                ['Education', data.education.length, GraduationCap],
                ['Certificates', data.certificates.length, Award],
              ].map(([label, count, Icon]) => <div className="admin-stat-card" key={label}><span className="admin-stat-icon"><Icon size={19} /></span><span className="admin-stat-count">{count}</span><span className="admin-stat-label">{label}</span></div>)}
            </section>
            <section className="admin-panel admin-overview-panel">
              <div className="admin-panel-heading"><div><span className="admin-eyebrow">CONTENT CHECKLIST</span><h2>Manage your portfolio</h2></div><span className="admin-total-pill">{totalItems} total entries</span></div>
              <div className="admin-quick-links">
                {SECTIONS.filter((section) => section.id !== 'overview').map(({ id, label, icon: Icon }) => (
                  <button type="button" className="admin-quick-link" key={id} onClick={() => setActiveSection(id)}><span className="admin-quick-icon"><Icon size={17} /></span><span>{label}</span><ChevronRight size={16} /></button>
                ))}
              </div>
              <button type="button" className="admin-reset-button" onClick={handleReset}><RotateCcw size={15} /> Restore original portfolio content</button>
            </section>
            <div className="admin-local-note"><Check size={17} /><p><strong>Administrator access verified</strong> — content is saved to Supabase. Row-level security restricts changes to accounts explicitly added to the portfolio administrator allowlist.</p></div>
          </>
        ) : (
          <section className="admin-content-section">
            {activeSection === 'profile' && (
              <div className="admin-panel">
                <div className="admin-panel-heading"><div><span className="admin-eyebrow">HERO & NAVIGATION</span><h2>Profile information</h2><p>Personal details used in your homepage and site navigation.</p></div></div>
                <RecordForm key="profile" fields={PROFILE_FIELDS} initialValue={data.profile} onSave={(value) => saveSection('profile', value)} />
              </div>
            )}
            {activeSection === 'sections' && (
              <SectionManager
                value={data.sectionSettings}
                onChange={(value) => saveSection('sectionSettings', value)}
                onEditContent={(sectionId) => setActiveSection(sectionId === 'hero' ? 'profile' : sectionId)}
              />
            )}
            {activeSection === 'about' && (
              <div className="admin-panel">
                <div className="admin-panel-heading"><div><span className="admin-eyebrow">ABOUT PAGE</span><h2>Your story</h2><p>Use a blank line between paragraphs.</p></div></div>
                <RecordForm key="about" fields={ABOUT_FIELDS} initialValue={data.about} onSave={(value) => saveSection('about', value)} />
              </div>
            )}
            {activeSection === 'contact' && (
              <div className="admin-panel">
                <div className="admin-panel-heading"><div><span className="admin-eyebrow">CONTACT PAGE</span><h2>Contact information</h2><p>These details are shown in your contact section and hero.</p></div></div>
                <RecordForm key="contact" fields={CONTACT_FIELDS} initialValue={data.contact} onSave={(value) => saveSection('contact', value)} />
              </div>
            )}
            {COLLECTIONS[activeSection] && <CollectionEditor key={activeSection} section={activeSection} records={data[activeSection]} onChange={(value) => saveSection(activeSection, value)} />}
            {activeSection === 'skills' && <SkillsEditor categories={data.skills} onChange={(value) => saveSection('skills', value)} />}
          </section>
        )}
      </main>
    </div>
  );
}

export default Admin;
