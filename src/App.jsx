import { useState } from 'react';
import './App.css';
// import FileDropTable from './FileDropTable.jsx';
import MergedXlsxTable from './MergedXlsxTable.jsx';

function App() {
	const [activeTool, setActiveTool] = useState('merged');

	return (
		<>
			<nav
				style={{
					display: 'flex',
					gap: '12px',
					padding: '12px',
					borderBottom: '1px solid #ccc',
					marginBottom: '16px',
				}}
			>
				<strong>APLA Audit Tools</strong>

				<button
					onClick={() => setActiveTool('merged')}
					disabled={activeTool === 'merged'}
				>
					Merge XLSX
				</button>

				{/* <button
					onClick={() => setActiveTool('single')}
					disabled={activeTool === 'single'}
				>
					Single XLSX Viewer
				</button> */}
			</nav>

			{activeTool === 'merged' && <MergedXlsxTable />}
			{/* {activeTool === 'single' && <FileDropTable />} */}
		</>
	);
}

export default App;
