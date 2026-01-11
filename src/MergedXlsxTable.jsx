import React, { useCallback, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
	useReactTable,
	getCoreRowModel,
	getSortedRowModel,
	getFilteredRowModel,
	flexRender,
} from '@tanstack/react-table';

const SOURCE_COL = '_source_file';

export default function MergedXlsxTable() {
	const [data, setData] = useState([]);
	const [sorting, setSorting] = useState([]);
	const [columnFilters, setColumnFilters] = useState([]);

	const headerSignatureRef = useRef(null);
	const rowHashSetRef = useRef(new Set());

	const normalizeHeaders = (headers) => headers.map((h) => h.trim()).sort();

	const getRowHash = (row, headers, filename) => {
		const orderedValues = headers.map((h) => row[h] ?? '');
		return JSON.stringify([...orderedValues, filename]);
	};

	const handleFiles = useCallback((files) => {
		Array.from(files).forEach((file) => {
			if (!file.name.endsWith('.xlsx')) return;

			const reader = new FileReader();

			reader.onload = (e) => {
				const workbook = XLSX.read(e.target.result, { type: 'array' });
				const sheet = workbook.Sheets[workbook.SheetNames[0]];
				const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

				if (rows.length === 0) return;

				const headers = Object.keys(rows[0]);
				const normalized = normalizeHeaders(headers);

				// First file sets the schema
				if (!headerSignatureRef.current) {
					headerSignatureRef.current = normalized;
				} else {
					const mismatch =
						normalized.length !== headerSignatureRef.current.length ||
						!normalized.every((h, i) => h === headerSignatureRef.current[i]);

					if (mismatch) {
						console.warn(`Rejected ${file.name}: header mismatch`);
						return;
					}
				}

				const acceptedRows = [];

				rows.forEach((row) => {
					const rowWithSource = {
						...row,
						[SOURCE_COL]: file.name,
					};

					const hash = getRowHash(row, headerSignatureRef.current, file.name);

					if (rowHashSetRef.current.has(hash)) return;

					rowHashSetRef.current.add(hash);
					acceptedRows.push(rowWithSource);
				});

				if (acceptedRows.length > 0) {
					setData((prev) => [...prev, ...acceptedRows]);
				}
			};

			reader.readAsArrayBuffer(file);
		});
	}, []);

	const columns = useMemo(() => {
		if (data.length === 0) return [];

		return Object.keys(data[0]).map((key) => ({
			accessorKey: key,
			header: key,
			cell: (info) => info.getValue(),
		}));
	}, [data]);

	const table = useReactTable({
		data,
		columns,
		state: { sorting, columnFilters },
		onSortingChange: setSorting,
		onColumnFiltersChange: setColumnFilters,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
	});

	const exportMergedXlsx = () => {
		if (data.length === 0) return;

		const worksheet = XLSX.utils.json_to_sheet(data);
		const workbook = XLSX.utils.book_new();

		XLSX.utils.book_append_sheet(workbook, worksheet, 'MergedData');
		XLSX.writeFile(workbook, 'merged-output.xlsx');
	};

	return (
		<div>
			<label
				onDrop={(e) => {
					e.preventDefault();
					handleFiles(e.dataTransfer.files);
				}}
				onDragOver={(e) => e.preventDefault()}
				style={{
					border: '2px dashed #999',
					padding: '30px',
					display: 'block',
					textAlign: 'center',
					cursor: 'pointer',
					marginBottom: '16px',
				}}
			>
				Drop .xlsx files here or click to upload
				<input
					type="file"
					accept=".xlsx"
					multiple
					hidden
					onChange={(e) => handleFiles(e.target.files)}
				/>
			</label>

			{data.length > 0 && (
				<>
					<button onClick={exportMergedXlsx}>Export as single XLSX</button>

					<table border="1" cellPadding="6" style={{ marginTop: '12px' }}>
						<thead>
							{table.getHeaderGroups().map((headerGroup) => (
								<tr key={headerGroup.id}>
									{headerGroup.headers.map((header) => (
										<th key={header.id}>
											<div
												onClick={header.column.getToggleSortingHandler()}
												style={{ cursor: 'pointer' }}
											>
												{flexRender(
													header.column.columnDef.header,
													header.getContext()
												)}
												{header.column.getIsSorted() === 'asc' && ' ▲'}
												{header.column.getIsSorted() === 'desc' && ' ▼'}
											</div>

											<input
												value={header.column.getFilterValue() ?? ''}
												onChange={(e) =>
													header.column.setFilterValue(e.target.value)
												}
												placeholder="Filter"
												style={{ width: '100%' }}
											/>
										</th>
									))}
								</tr>
							))}
						</thead>

						<tbody>
							{table.getRowModel().rows.map((row) => (
								<tr key={row.id}>
									{row.getVisibleCells().map((cell) => (
										<td key={cell.id}>
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext()
											)}
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</>
			)}
		</div>
	);
}
