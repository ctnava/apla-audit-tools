import React, { useCallback, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import {
	useReactTable,
	getCoreRowModel,
	getSortedRowModel,
	getFilteredRowModel,
	flexRender,
} from '@tanstack/react-table';

export default function FileDropTable() {
	const [data, setData] = useState([]);
	const [sorting, setSorting] = useState([]);
	const [columnFilters, setColumnFilters] = useState([]);

	const handleFiles = useCallback((files) => {
		const allRows = [];

		Array.from(files).forEach((file) => {
			if (!file.name.endsWith('.xlsx')) return;

			const reader = new FileReader();
			reader.onload = (e) => {
				const workbook = XLSX.read(e.target.result, { type: 'array' });
				const sheet = workbook.Sheets[workbook.SheetNames[0]];
				const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

				allRows.push(...rows);
				setData([...allRows]);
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
					marginBottom: '20px',
					cursor: 'pointer',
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
				<table border="1" cellPadding="6">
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

										{header.column.getCanFilter() && (
											<input
												value={header.column.getFilterValue() ?? ''}
												onChange={(e) =>
													header.column.setFilterValue(e.target.value)
												}
												placeholder="Filter..."
												style={{ width: '100%' }}
											/>
										)}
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
										{flexRender(cell.column.columnDef.cell, cell.getContext())}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			)}
		</div>
	);
}
