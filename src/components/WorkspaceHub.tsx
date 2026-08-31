import { useEffect, useState } from 'react';
import { Key, FileSpreadsheet, File as FileIcon, Database, HardDrive, RefreshCw } from 'lucide-react';
import type { User } from 'firebase/auth';
import { initAuth, googleSignIn, logout } from '../lib/auth';
import { workspaceSync } from '../lib/workspaceSync';

declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}

export default function WorkspaceHub() {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [pickerApiLoaded, setPickerApiLoaded] = useState(false);
  const [selectedFile, setSelectedFile] = useState<any | null>(null);
  const [syncOutput, setSyncOutput] = useState<any | null>(null);
  const [outputType, setOutputType] = useState<'sheet' | 'text' | 'json' | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(false);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setNeedsAuth(false);
        setUser(user);
        setToken(token);
      },
      () => setNeedsAuth(true)
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (window.gapi) {
      window.gapi.load('picker', () => {
        setPickerApiLoaded(true);
      });
    }
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
      }
    } catch (err) {
      console.error('Login failed:', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setNeedsAuth(true);
    setToken(null);
    setUser(null);
    setSelectedFile(null);
    setSyncOutput(null);
    setOutputType(null);
  };

  const createPicker = (viewType?: 'DOCS' | 'FORMS' | 'SPREADSHEETS') => {
    if (!pickerApiLoaded || !token) return;

    const pickerOrigin =
      window.location.ancestorOrigins &&
      window.location.ancestorOrigins.length > 0
        ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
        : window.location.origin;

    let builder = new window.google.picker.PickerBuilder()
      .setOAuthToken(token)
      .setCallback(pickerCallback)
      .setOrigin(pickerOrigin);

    if (viewType === 'DOCS') {
      builder.addView(window.google.picker.ViewId.DOCS);
    } else if (viewType === 'FORMS') {
      builder.addView(window.google.picker.ViewId.FORMS);
    } else if (viewType === 'SPREADSHEETS') {
      builder.addView(window.google.picker.ViewId.SPREADSHEETS);
    } else {
      builder.addView(window.google.picker.ViewId.DOCS);
      builder.addView(window.google.picker.ViewId.SPREADSHEETS);
      builder.addView(window.google.picker.ViewId.FORMS);
    }

    const picker = builder.build();
    picker.setVisible(true);
  };

  const pickerCallback = async (data: any) => {
    if (data.action === window.google.picker.Action.PICKED) {
      const file = data.docs[0];
      setSelectedFile(file);
      
      setIsLoadingData(true);
      try {
        if (file.mimeType === 'application/vnd.google-apps.spreadsheet') {
          const values = await workspaceSync.fetchSheetData(token!, file.id);
          setSyncOutput(values);
          setOutputType('sheet');
        } else if (file.mimeType === 'application/vnd.google-apps.document') {
          const text = await workspaceSync.fetchDocContent(token!, file.id);
          setSyncOutput(text);
          setOutputType('text');
        } else if (file.mimeType === 'application/vnd.google-apps.form') {
          const responses = await workspaceSync.fetchFormResponses(token!, file.id);
          setSyncOutput(JSON.stringify(responses, null, 2));
          setOutputType('json');
        } else {
          setSyncOutput(null);
          setOutputType(null);
        }
      } catch (err) {
        console.error('Fetch error:', err);
        setSyncOutput('Error fetching data from selected asset.');
        setOutputType('text');
      } finally {
        setIsLoadingData(false);
      }
    }
  };

  const handleExportManifest = async () => {
    if (!token) return;
    setIsLoadingData(true);
    setOutputType('json');
    try {
      const manifest = {
        version: "2.4.0-STABLE",
        timestamp: new Date().toISOString(),
        agents: ["Omega", "Alpha", "Research", "Workflow", "Vault"],
        status: "ACTIVE"
      };
      const result = await workspaceSync.exportManifestToDrive(token, manifest);
      setSyncOutput(JSON.stringify(result, null, 2));
    } catch (err) {
      console.error(err);
      setSyncOutput("Export failed.");
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleLoadChat = async () => {
    if (!token) return;
    setIsLoadingData(true);
    setOutputType('json');
    try {
      const result = await workspaceSync.fetchChatSpaces(token);
      setSyncOutput(JSON.stringify(result, null, 2));
    } catch (err) {
      console.error(err);
      setSyncOutput("Failed to fetch chat spaces.");
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleLoadTasks = async () => {
    if (!token) return;
    setIsLoadingData(true);
    setOutputType('json');
    try {
      const result = await workspaceSync.fetchTasks(token);
      setSyncOutput(JSON.stringify(result, null, 2));
    } catch (err) {
      console.error(err);
      setSyncOutput("Failed to fetch tasks.");
    } finally {
      setIsLoadingData(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-2xl mx-auto pb-6 custom-scrollbar overflow-y-auto">
      <h2 className="text-lg font-bold tracking-tight text-bento-text mb-1">Sovereign Vault</h2>
      <p className="text-bento-muted text-[11px] mb-6 font-mono tracking-wide uppercase">Workspace Integrations</p>

      {needsAuth ? (
        <div className="bento-inner p-8 flex flex-col items-center justify-center text-center h-full max-h-[300px] border-bento-yellow/20">
          <Key className="w-12 h-12 text-bento-yellow mb-4 opacity-70" />
          <p className="text-[10px] text-bento-muted font-mono uppercase mb-6">Access Secured &bull; Auth Required</p>
          
          <button 
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="gsi-material-button disabled:opacity-50"
            style={{
              backgroundColor: '#161B22', border: '1px solid #30363D', color: '#C9D1D9', 
              borderRadius: '4px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '12px',
              fontFamily: 'Roboto, arial, sans-serif', fontSize: '14px', fontWeight: 500, cursor: 'pointer'
            }}
          >
            <div className="gsi-material-button-icon bg-white p-1 rounded-sm">
              <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{display: 'block', width: '18px', height: '18px'}}>
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                <path fill="none" d="M0 0h48v48H0z"></path>
              </svg>
            </div>
            <span className="gsi-material-button-contents">{isLoggingIn ? 'Connecting...' : 'Sign in with Google'}</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="bento-inner p-4 border-bento-green/30 flex justify-between items-center">
            <div className="flex items-center gap-3">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="Profile" className="w-8 h-8 rounded-full border border-bento-border" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-bento-panel flex items-center justify-center border border-bento-border">
                  <User className="w-4 h-4 text-bento-muted" />
                </div>
              )}
              <div>
                <p className="text-[12px] font-bold text-bento-text">{user?.displayName}</p>
                <p className="text-[10px] text-bento-muted font-mono">{user?.email}</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="px-3 py-1.5 text-[9px] font-mono tracking-wide uppercase border border-bento-border rounded hover:bg-bento-panel transition-colors"
            >
              Disconnect
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Drive & Picker */}
            <div className="bento-inner p-4 flex flex-col gap-3 border-bento-blue/20">
              <div className="flex items-center gap-2 mb-2">
                <HardDrive className="w-4 h-4 text-bento-blue" />
                <h4 className="text-[12px] font-bold tracking-wide">Google Drive</h4>
              </div>
              <p className="text-[10px] text-bento-muted mb-2 flex-grow">Select documents or spreadsheets to import into the ecosystem.</p>
              <div className="flex gap-2">
                <button 
                  onClick={() => createPicker()}
                  disabled={!pickerApiLoaded}
                  className="flex-1 px-4 py-2 bg-bento-blue/10 text-bento-blue border border-bento-blue/30 rounded text-[10px] font-bold uppercase tracking-widest hover:bg-bento-blue/20 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {pickerApiLoaded ? 'Picker' : 'Wait...'}
                </button>
                <button 
                  onClick={handleExportManifest}
                  disabled={!pickerApiLoaded}
                  className="flex-1 px-4 py-2 bg-bento-text/10 text-bento-text border border-bento-text/30 rounded text-[10px] font-bold uppercase tracking-widest hover:bg-bento-text/20 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  Export
                </button>
              </div>
            </div>
            
            {/* Selected File / Data Source */}
            <div className="bento-inner p-4 flex flex-col gap-3">
              <div className="flex items-center gap-2 mb-2">
                <Database className="w-4 h-4 text-bento-yellow" />
                <h4 className="text-[12px] font-bold tracking-wide">Active Source</h4>
              </div>
              {selectedFile ? (
                <div className="text-[10px] bg-bento-panel p-2 border border-bento-border rounded">
                  <p className="text-bento-muted mb-1 font-mono truncate text-[9px]">ID: {selectedFile.id}</p>
                  <p className="text-bento-text font-bold truncate flex items-center gap-1.5">
                    {selectedFile.mimeType === 'application/vnd.google-apps.spreadsheet' ? (
                      <FileSpreadsheet className="w-3 h-3 text-bento-green" />
                    ) : (
                      <FileIcon className="w-3 h-3 text-bento-muted" />
                    )}
                    {selectedFile.name}
                  </p>
                </div>
              ) : (
                <p className="text-[10px] text-bento-muted mb-2 flex-grow flex items-center justify-center border border-dashed border-bento-border/50 rounded bg-bento-bg/50">
                  No active source
                </p>
              )}
            </div>

            {/* Google Chat */}
            <div className="bento-inner p-4 flex flex-col gap-3 border-bento-green/20">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-4 h-4 rounded text-bento-green flex items-center justify-center">💬</span>
                <h4 className="text-[12px] font-bold tracking-wide">Google Chat</h4>
              </div>
              <p className="text-[10px] text-bento-muted mb-2 flex-grow">Connect Agent Layer to Chat spaces for automated reporting.</p>
              <button 
                onClick={handleLoadChat}
                className="w-full px-4 py-2 bg-bento-green/5 text-bento-green border border-bento-green/30 rounded text-[10px] font-bold uppercase tracking-widest hover:bg-bento-green/20 transition-colors cursor-pointer"
              >
                Sync Spaces
              </button>
            </div>

            {/* Google Tasks */}
            <div className="bento-inner p-4 flex flex-col gap-3 border-bento-purple/20">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-4 h-4 rounded text-bento-purple flex items-center justify-center">✓</span>
                <h4 className="text-[12px] font-bold tracking-wide">Google Tasks</h4>
              </div>
              <p className="text-[10px] text-bento-muted mb-2 flex-grow">Import tasks directly into Hustle Hack quest progression.</p>
              <button 
                onClick={handleLoadTasks}
                className="w-full px-4 py-2 bg-bento-purple/10 text-bento-purple border border-bento-purple/30 rounded text-[10px] font-bold uppercase tracking-widest hover:bg-bento-purple/20 transition-colors cursor-pointer"
              >
                Load Task List
              </button>
            </div>

            {/* Google Forms */}
            <div className="bento-inner p-4 flex flex-col gap-3 border-[#673AB7]/20">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-4 h-4 rounded text-[#673AB7] flex items-center justify-center">📝</span>
                <h4 className="text-[12px] font-bold tracking-wide">Google Forms</h4>
              </div>
              <p className="text-[10px] text-bento-muted mb-2 flex-grow">Trigger OS workflows from form submission webhooks.</p>
              <button 
                onClick={() => createPicker('FORMS')}
                disabled={!pickerApiLoaded}
                className="w-full px-4 py-2 bg-[#673AB7]/10 text-[#673AB7] border border-[#673AB7]/30 rounded text-[10px] font-bold uppercase tracking-widest hover:bg-[#673AB7]/20 transition-colors cursor-pointer disabled:opacity-50"
              >
                Fetch Responses
              </button>
            </div>

            {/* Google Docs */}
            <div className="bento-inner p-4 flex flex-col gap-3 border-[#4285F4]/20">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-4 h-4 rounded text-[#4285F4] flex items-center justify-center">📄</span>
                <h4 className="text-[12px] font-bold tracking-wide">Google Docs</h4>
              </div>
              <p className="text-[10px] text-bento-muted mb-2 flex-grow">Parse document structure for the Knowledge Vault index.</p>
              <button 
                onClick={() => createPicker('DOCS')}
                disabled={!pickerApiLoaded}
                className="w-full px-4 py-2 bg-[#4285F4]/10 text-[#4285F4] border border-[#4285F4]/30 rounded text-[10px] font-bold uppercase tracking-widest hover:bg-[#4285F4]/20 transition-colors cursor-pointer disabled:opacity-50"
              >
                Read Document
              </button>
            </div>
          </div>

          {isLoadingData && (
            <div className="bento-inner p-6 flex flex-col items-center justify-center gap-3">
              <RefreshCw className="w-6 h-6 text-bento-muted animate-spin" />
              <p className="text-[10px] text-bento-muted font-mono uppercase tracking-widest">Ingesting Data Stream...</p>
            </div>
          )}

          {syncOutput && !isLoadingData && (
            <div className="bento-inner p-0 overflow-hidden flex flex-col mt-4">
              <div className="bg-bento-panel px-4 py-2 border-b border-bento-border flex justify-between items-center">
                <h4 className="text-[10px] font-bold uppercase tracking-widest">Sync Output Stream</h4>
                <span className="text-[9px] text-bento-green font-mono">OK</span>
              </div>
              <div className="overflow-x-auto custom-scrollbar p-4 max-h-[300px] overflow-y-auto">
                {outputType === 'sheet' && Array.isArray(syncOutput) ? (
                  <table className="w-full text-left text-[10px] font-mono whitespace-nowrap">
                    <tbody>
                      {syncOutput.map((row, i) => (
                        <tr key={i} className="border-b border-bento-border/30 last:border-0 hover:bg-bento-panel/50">
                          {row.map((cell: any, j: number) => (
                            <td key={j} className={`px-2 py-1.5 ${i === 0 ? 'text-bento-muted font-bold' : 'text-bento-text'}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                      {syncOutput.length === 0 && (
                        <tr><td className="px-2 py-4 text-center text-bento-muted">Empty Range</td></tr>
                      )}
                    </tbody>
                  </table>
                ) : outputType === 'json' ? (
                  <pre className="text-[10px] font-mono text-bento-text whitespace-pre-wrap">
                    {syncOutput}
                  </pre>
                ) : (
                  <div className="text-[11px] font-sans text-bento-text leading-relaxed whitespace-pre-wrap">
                    {syncOutput}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
