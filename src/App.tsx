import { useRef, useState } from 'react';
import { image as imageTools, api } from '@appdeploy/client';
import {
  Camera,
  Leaf,
  Upload,
  Sprout,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

type Result = { label: string; guidance: string; note: string };

export default function App() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function chooseFile(next: File | undefined) {
    if (!next) return;
    if (!next.type.startsWith('image/')) {
      setError('Please choose a leaf photo in JPG, PNG, or WEBP format.');
      return;
    }
    setFile(next);
    setPreview(URL.createObjectURL(next));
    setResult(null);
    setError('');
  }

  async function analyse() {
    if (!file) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const prepared = await imageTools.resizeIfNeeded(file);
      const response = await api.post('/api/analyse', {
        image: prepared.data,
        mimeType: prepared.mimeType,
      });
      setResult(response.data as Result);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Analysis could not be completed. Please try again with a clearer leaf photo.'
      );
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setFile(null);
    setPreview('');
    setResult(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <main className="page-shell">
      <nav className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark">
            <Leaf size={20} />
          </span>{' '}
          LeafCare <b>AI</b>
        </a>
        <span className="nav-note">
          <ShieldCheck size={15} /> Crop health assistant
        </span>
      </nav>
      <section className="hero">
        <div className="eyebrow">
          <Sprout size={15} /> SMART AGRICULTURE • IMAGE ANALYSIS
        </div>
        <h1>
          Healthier crops
          <br />
          <span>start with a leaf.</span>
        </h1>
        <p className="intro">
          Upload a clear photo of a crop leaf to explore possible disease
          symptoms and learn what to check next.
        </p>
      </section>
      <section className="workspace">
        <div className="upload-card">
          <div className="section-heading">
            <div>
              <span className="step">01</span>
              <h2>Upload a leaf photo</h2>
            </div>
            <span className="format">JPG · PNG · WEBP</span>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hidden
            onChange={e => chooseFile(e.target.files?.[0])}
          />
          {preview ? (
            <div className="preview-wrap">
              <img src={preview} alt="Selected crop leaf" className="preview" />
              <button
                className="change-photo"
                onClick={() => inputRef.current?.click()}
              >
                <Camera size={16} /> Change photo
              </button>
            </div>
          ) : (
            <button
              className="dropzone"
              onClick={() => inputRef.current?.click()}
            >
              <span className="upload-icon">
                <Upload size={24} />
              </span>
              <strong>Choose a leaf image</strong>
              <span>Tap to browse photos from your device</span>
              <small>
                For best results, use good lighting and show one leaf clearly.
              </small>
            </button>
          )}
          <button
            className="analyse-button"
            disabled={!file || loading}
            onClick={analyse}
          >
            {loading ? (
              <>
                <RefreshCw className="spin" size={17} /> Analysing image…
              </>
            ) : (
              <>
                <Leaf size={17} /> Analyse crop leaf
              </>
            )}
          </button>
          {error && (
            <p className="error">
              <AlertTriangle size={16} /> {error}
            </p>
          )}
        </div>
        <div className="result-card">
          <div className="section-heading">
            <div>
              <span className="step">02</span>
              <h2>Analysis result</h2>
            </div>
            <span className="format">AI ASSISTANT</span>
          </div>
          {result ? (
            <div className="result-content">
              <span className="result-label">POSSIBLE MATCH</span>
              <h3>{result.label}</h3>
              <p>{result.guidance}</p>
              <div className="notice">
                <ShieldCheck size={18} />
                <span>{result.note}</span>
              </div>
              <button className="reset-button" onClick={reset}>
                Analyse another leaf
              </button>
            </div>
          ) : (
            <div className="empty-result">
              <div className="leaf-art">
                <Leaf size={42} />
              </div>
              <h3>Your result will appear here</h3>
              <p>
                After you upload a photo and start the analysis, the possible
                match and suggested next steps will be shown here.
              </p>
            </div>
          )}
        </div>
      </section>
      <section className="tips">
        <h2>Get a clearer result</h2>
        <div className="tip-grid">
          <div>
            <span>01</span>
            <b>Good lighting</b>
            <p>Take the photo in daylight without strong shadows.</p>
          </div>
          <div>
            <span>02</span>
            <b>Focus on the leaf</b>