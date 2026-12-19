import { useRef, useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { adminApi, resolveAssetUrl } from '../../api/client.js';

export function Field({ label, hint, children }) {
  return (
    <div>
      <label className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-neutral-400">
        <span>{label}</span>
        {hint && <span className="font-normal normal-case tracking-normal text-neutral-500">{hint}</span>}
      </label>
      {children}
    </div>
  );
}

export const inputCls =
  'w-full rounded-lg border border-white/10 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]';

export function TextInput({ value, onChange, placeholder = '', type = 'text' }) {
  return (
    <input
      type={type}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={inputCls}
    />
  );
}

export function TextArea({ value, onChange, rows = 3, placeholder = '' }) {
  return (
    <textarea
      rows={rows}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`${inputCls} resize-y`}
    />
  );
}

export function ImagePickerField({ label, value, onChange, assets = [], onAssetUploaded, notify }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      notify?.('error', 'Image must be 5 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      setUploading(true);
      try {
        const res = await adminApi.uploadAsset(file.name, reader.result);
        onChange(res.asset.url);
        onAssetUploaded?.(res.asset);
        notify?.('success', `Uploaded ${res.asset.name}`);
      } catch (err) {
        notify?.('error', err.message || 'Upload failed.');
      } finally {
        setUploading(false);
        if (fileRef.current) fileRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <Field label={label}>
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start">
        <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-black p-1">
          {value ? (
            <img
              src={resolveAssetUrl(value)}
              alt=""
              className="h-full w-full object-contain"
            />
          ) : (
            <span className="text-[11px] text-neutral-600">No image</span>
          )}
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={value ?? ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/hero-bg.jpg or https://..."
              className={inputCls}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-white transition hover:border-[#dc142c] hover:bg-[#dc142c]/20 disabled:opacity-60"
            >
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              <span>Upload</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFile}
              className="hidden"
            />
          </div>

          {assets.length > 0 && (
            <select
              value={assets.some((a) => a.url === value) ? value : ''}
              onChange={(e) => e.target.value && onChange(e.target.value)}
              className={`${inputCls} py-2 text-xs text-neutral-300`}
            >
              <option value="">Choose from media library ({assets.length} files)…</option>
              {assets.map((asset) => (
                <option key={asset.url} value={asset.url}>
                  {asset.url}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
    </Field>
  );
}
