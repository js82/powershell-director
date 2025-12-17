import './App.css';
import { useState, useEffect } from 'react';

function App() {
  const [commands, setCommands] = useState({});
  const [updatingHelp, setUpdatingHelp] = useState(false);
  const [updateStatus, setUpdateStatus] = useState(null);

  useEffect(() => {
    const fetchCommands = async () => {
      try {
        const response = await fetch('http://localhost:5081/PS/run?script=Get-Command | Select-Object Name');
        const json = await response.json();
        const cmds = {};
        console.log(json);
        json.results.forEach(cmd => {
          if (cmds[cmd]) return;
          cmds[cmd] = { name: cmd, description: null };
        });
        setCommands(cmds);
        console.log('Fetched commands:', cmds);
        // Asynchronously fetch help for each command
        Object.keys(cmds).forEach(async (name) => {
          try {
            const helpResponse = await fetch(`http://localhost:5081/PS/help?command=${name}`);
            const helpJson = await helpResponse.json();
            const desc = helpJson.results[0] || 'No description';
            setCommands(prev => ({ ...prev, [name]: { ...prev[name], description: desc } }));
          } catch (error) {
            console.error(`Error fetching help for ${name}:`, error);
            setCommands(prev => ({ ...prev, [name]: { ...prev[name], description: 'Error loading description' } }));
          }
        });
      } catch (error) {
        console.error('Error fetching commands:', error);
      }
    };

    fetchCommands();
  }, []);

  const callUpdateHelp = async () => {
    setUpdatingHelp(true);
    setUpdateStatus(null);
    try {
      const resp = await fetch('http://localhost:5081/PS/updatehelp', { method: 'POST' });
      if (!resp.ok) {
        const err = await resp.json();
        setUpdateStatus({ ok: false, message: (err && err.Errors) ? JSON.stringify(err.Errors) : 'Failed' });
      } else {
        setUpdateStatus({ ok: true, message: 'Update-Help started successfully' });
      }
    } catch (e) {
      setUpdateStatus({ ok: false, message: e.message });
    } finally {
      setUpdatingHelp(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <div className="header-row">
          <h1>PowerShell Commands</h1>
          <div className="actions">
            <button className="btn" onClick={callUpdateHelp} disabled={updatingHelp}>
              {updatingHelp ? 'Updating...' : 'Update Help'}
            </button>
            {updateStatus && (
              <span className={updateStatus.ok ? 'status-ok' : 'status-fail'}>{updateStatus.message}</span>
            )}
          </div>
        </div>

        <div className="table-wrap">
          <table className="commands-table">
            <thead>
              <tr>
                <th>Command</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {Object.values(commands).map(cmd => (
                <tr key={cmd.name}>
                  <td className="cmd-name">{cmd.name}</td>
                  <td className="cmd-desc">{cmd.description || 'Loading...'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </header>
    </div>
  );
}

export default App;
