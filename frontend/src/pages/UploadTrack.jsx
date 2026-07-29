import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth.context';
import { useToast } from '../context/toast.context';
import { musicApi } from '../services/api';
import { Upload, FileAudio, X, AlertCircle } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function UploadTrack() {
  const { user, isArtist } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  
  const fileInputRef = useRef(null);

  // Security redirect for non-artists
  if (!isArtist) {
    return (
      <div className="main-content">
        <Navbar title="Access Denied" />
        <div className="content-body" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <div className="empty-state" style={{ maxWidth: '400px' }}>
            <AlertCircle size={48} style={{ color: 'var(--color-danger)' }} />
            <h3>Artists Only</h3>
            <p>Your current account role is "{user?.role || 'guest'}". Only users registered with the Artist role can upload and publish music tracks.</p>
            <button className="btn btn-primary" onClick={() => navigate('/')}>Return Home</button>
          </div>
        </div>
      </div>
    );
  }

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    // Check file type: should be audio
    if (!selectedFile.type.startsWith('audio/')) {
      setError('Please select an audio file (e.g., MP3, WAV, M4A)');
      setFile(null);
      return;
    }
    
    // Check file size: max 10MB
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (selectedFile.size > maxSize) {
      setError('Audio file must be smaller than 10MB');
      setFile(null);
      return;
    }

    setError('');
    setFile(selectedFile);
    // Auto-populate title if empty
    if (!title) {
      const cleanName = selectedFile.name.replace(/\.[^/.]+$/, ""); // Strip file extension
      setTitle(cleanName);
    }
  };

  const removeFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title.trim()) {
      setError('Track title is required');
      return;
    }
    if (!file) {
      setError('Please select an audio file to upload');
      return;
    }

    setIsUploading(true);
    setError('');

    try {
      showToast('Uploading track...', 'Transferring audio to server. This may take a moment.', 'success');
      const response = await musicApi.upload(file, title);
      
      showToast('Upload Successful!', `"${title}" has been published.`, 'success');
      
      // Reset form
      setTitle('');
      removeFile();
      
      // Redirect to Home
      navigate('/');
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred during upload. Please verify file format.');
      showToast('Upload Failed', err.message || 'Verification or storage transfer failed.', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="main-content">
      <Navbar title="Upload Music" />

      <div className="content-body">
        <div className="upload-card">
          <h3 style={{ marginBottom: '8px', fontSize: '1.25rem' }}>Publish Your Track</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '24px' }}>
            Upload high-quality audio files. Supported formats: MP3, WAV, M4A. Max size: 10MB.
          </p>

          <form onSubmit={handleSubmit}>
            {error && (
              <div 
                style={{ 
                  backgroundColor: 'rgba(239, 68, 68, 0.1)', 
                  border: '1px solid rgba(239, 68, 68, 0.2)', 
                  color: 'var(--color-danger)', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  fontSize: '0.875rem',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="input-group">
              <label className="input-label" htmlFor="track-title">Track Title</label>
              <input
                id="track-title"
                type="text"
                className="input-control"
                placeholder="e.g. My New Single"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isUploading}
              />
            </div>

            <div className="input-group">
              <label className="input-label">Audio File</label>
              
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="audio/*"
                style={{ display: 'none' }}
                disabled={isUploading}
              />

              {!file ? (
                <div 
                  className={`upload-dropzone ${dragActive ? 'active' : ''}`}
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="upload-icon" size={36} />
                  <div>
                    <p style={{ fontWeight: '600', fontSize: '0.9375rem', marginBottom: '4px' }}>
                      Drag and drop your audio file here
                    </p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>
                      or click to browse local files
                    </p>
                  </div>
                </div>
              ) : (
                <div className="file-info">
                  <div className="file-name-container">
                    <FileAudio size={20} style={{ color: 'var(--color-primary)' }} />
                    <span className="file-name-text" title={file.name}>
                      {file.name}
                    </span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
                      ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                    </span>
                  </div>
                  <button 
                    type="button" 
                    className="remove-file-btn" 
                    onClick={removeFile}
                    disabled={isUploading}
                    title="Remove file"
                  >
                    <X size={18} />
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px', borderRadius: '8px', marginTop: '12px' }}
              disabled={isUploading}
            >
              {isUploading ? 'Publishing and Uploading...' : 'Publish Track'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
