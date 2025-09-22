import { useEffect, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import axios from 'axios';
import Papa from 'papaparse';
import {
  Box,
  Stack,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Pagination,
  TableSortLabel,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Menu,
  Checkbox,
  FormControlLabel,
  Divider
} from '@mui/material';
import { useNavigate } from 'react-router';

const headCells = [
  { id: 'ShortName', label: 'Short Name', align: 'left', sortable: true },
  { id: 'MoveInDate', label: 'Move In Date', align: 'left', sortable: true },
  { id: 'LeaseSignDate', label: 'Lease Sign Date', align: 'left', sortable: true },
  { id: 'MLSDom', label: 'MLS Dom', align: 'left', sortable: true },
  { id: 'MARAgent', label: 'MAR Agent', align: 'left', sortable: true },
  { id: 'ClientExperienceSpecialist', label: 'Client Experience Specialist', align: 'left', sortable: true },
  { id: 'LeasingAgent', label: 'Brokerage', align: 'left', sortable: true },
  { id: 'Location', label: 'Location', align: 'left', sortable: true },
  { id: 'Property', label: 'Property', align: 'left', sortable: true },
  { id: 'Address', label: 'Address', align: 'left', sortable: true },
  { id: 'Suite', label: 'Suite', align: 'left', sortable: true },
  { id: 'Beds', label: 'Beds', align: 'left', sortable: true },
  { id: 'Baths', label: 'Baths', align: 'left', sortable: true },
  { id: 'SF', label: 'Square Feet (SF)', align: 'left', sortable: true },
  { id: 'ParkingLocker', label: 'Parking/Locker', align: 'left', sortable: true },
  { id: 'Balcony', label: 'Balcony', align: 'left', sortable: true },
  { id: 'Rent', label: 'MLS Rent', align: 'left', sortable: true },
  { id: 'RentPerSF', label: 'Rent / SF', align: 'left', sortable: true },
  { id: 'VacateDate', label: 'Vacate Date', align: 'left', sortable: true },
  { id: 'Availability', label: 'Availability', align: 'left', sortable: true },
  { id: 'ShowOnMLSDate', label: 'Show on MLS Date', align: 'left', sortable: true },
  { id: 'SuiteStatus', label: 'Suite Status', align: 'left', sortable: true },
  { id: 'ECC', label: 'ECC', align: 'left', sortable: true },
  { id: 'Parking1', label: 'Parking 1', align: 'left', sortable: true },
  { id: 'Parking2', label: 'Parking 2', align: 'left', sortable: true },
  { id: 'Locker1', label: 'Locker 1', align: 'left', sortable: true },
  { id: 'Locker2', label: 'Locker 2', align: 'left', sortable: true },
  { id: 'AListComment', label: 'A List Comment', align: 'left', sortable: true },
  { id: 'leasing_status', label: 'Leasing Status', align: 'left', sortable: true },
  { id: 'date_uploaded', label: 'Date Uploaded', align: 'left', sortable: true },
  { id: 'leasing_rep_1', label: 'Leasing Rep 1', align: 'left', sortable: true },
  { id: 'leasing_rep_2', label: 'Leasing Rep 2', align: 'left', sortable: true },
];

function TableHeader({ order, orderBy, onRequestSort, visibleColumns }) {
  const createSortHandler = (property) => (event) => onRequestSort(event, property);
  return (
    <TableHead>
      <TableRow>
        {headCells.filter((h) => visibleColumns[h.id]).map((headCell) => (
          <TableCell key={headCell.id} align={headCell.align} sx={{ minWidth: 140 }}>
            {headCell.sortable ? (
              <TableSortLabel
                active={orderBy === headCell.id}
                direction={orderBy === headCell.id ? order : 'asc'}
                onClick={createSortHandler(headCell.id)}
              >
                {headCell.label}
              </TableSortLabel>
            ) : (
              headCell.label
            )}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

export default function LeasingTable() {
  const [leasing, setLeasing] = useState([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [orderBy, setOrderBy] = useState('ShortName');
  const [order, setOrder] = useState('asc');
  const [pageSize, setPageSize] = useState(10);
  const [columnsMenuAnchor, setColumnsMenuAnchor] = useState(null);
  const [visibleColumns, setVisibleColumns] = useState(headCells.reduce((acc, h) => ({ ...acc, [h.id]: true }), {}));
  const [filters, setFilters] = useState(headCells.reduce((acc, h) => ({ ...acc, [h.id]: '' }), {}));
  const navigate = useNavigate();

  const fetchLeasing = async (all = false) => {
    const response = await axios.get(`${import.meta.env.VITE_APP_API_URL}/api/leasing`, {
      params: {
        page: all ? 1 : pageNumber,
        pagesize: all ? 99999 : pageSize,
        orderby: `${orderBy} ${order}`,
        ...filters
      },
      headers: { Accept: 'application/json' }
    });
    if (!all) {
      setLeasing(response.data.data);
      setTotalPages(Math.ceil(response.data.total / (pageSize || 1)));
    }
    return response.data.data;
  };

 const mapRowData = (row, field) => {
  const value = row[field];

  if (value == null || value === '') return '--';

  if (field === 'Rent') {
    return `$ ${value}`;
  }

  return value;
};

  const exportPDF = async () => {
    const allLeasing = await fetchLeasing(true);
    const doc = new jsPDF('l', 'pt', 'a3');
    doc.setFontSize(16);
    doc.text('Leasing Units — Master Listing', 40, 40);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 40, 60);

    const activeCols = headCells.filter((h) => visibleColumns[h.id]);
    const headers = [activeCols.map((h) => h.label)];
    const rows = allLeasing.map((b) => activeCols.map((h) => mapRowData(b, h.id)));

    autoTable(doc, {
      head: headers,
      body: rows,
      startY: 80,
      styles: { fontSize: 6, cellPadding: 3, overflow: 'linebreak' },
      headStyles: { fillColor: [30, 64, 175], textColor: 255 }
    });

    doc.save(`leasing_master_listing_${new Date().toISOString().replace(/[:.]/g, '')}.pdf`);
  };

  const exportToCSV = async () => {
    const allLeasing = await fetchLeasing(true);
    const csvData = allLeasing.map((row) => {
      const filtered = {};
      headCells.forEach((h) => {
        if (visibleColumns[h.id]) filtered[h.label] = mapRowData(row, h.id);
      });
      return filtered;
    });
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `leasing_master_listing_${new Date().toLocaleString().replace(/[:,]/g, '')}.csv`;
    link.click();
  };

  useEffect(() => {
    const token = localStorage.getItem('rm_api_token');
    if (!token) navigate('/');
  }, [navigate]);

  useEffect(() => {
    fetchLeasing();
  }, [pageNumber, orderBy, order, pageSize]);

  useEffect(() => {
    const delay = setTimeout(() => {
      setPageNumber(1);
      fetchLeasing();
    }, 500);
    return () => clearTimeout(delay);
  }, [filters]);

  const handlePageChange = (event, value) => setPageNumber(value);
  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };
  const handleFilterChange = (field) => (e) => setFilters((prev) => ({ ...prev, [field]: e.target.value }));
  const openColumnsMenu = (e) => setColumnsMenuAnchor(e.currentTarget);
  const closeColumnsMenu = () => setColumnsMenuAnchor(null);
  const toggleColumn = (id) => setVisibleColumns((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <Box>
      <Stack spacing={1} sx={{ mb: 2 }}>
        <Typography variant="h5">Leasing Listing</Typography>
        <Typography variant="body2" color="text.secondary">
          Manage page size, column visibility, and export options.
        </Typography>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel id="page-size-label">Rows per page</InputLabel>
          <Select labelId="page-size-label" value={pageSize} onChange={(e) => setPageSize(e.target.value)}>
            {[10, 20, 30, 50, 100].map((opt) => (
              <MenuItem key={opt} value={opt}>{opt}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <Button variant="outlined" onClick={openColumnsMenu}>Columns</Button>
        <Menu anchorEl={columnsMenuAnchor} open={Boolean(columnsMenuAnchor)} onClose={closeColumnsMenu}>
          <Box sx={{ px: 1.5, py: 1 }}>
            <Typography variant="subtitle2">Toggle Columns</Typography>
          </Box>
          <Divider />
          {headCells.map((h) => (
            <MenuItem key={h.id} onClick={() => toggleColumn(h.id)}>
              <FormControlLabel
                control={<Checkbox checked={visibleColumns[h.id]} onChange={() => toggleColumn(h.id)} />}
                label={h.label}
              />
            </MenuItem>
          ))}
        </Menu>

        <Box sx={{ flexGrow: 1 }} />

        <Stack direction="row" spacing={1}>
          <Button variant="contained" onClick={exportPDF}>Export PDF</Button>
          <Button variant="contained" onClick={exportToCSV}>Export CSV</Button>
        </Stack>
      </Stack>

      <TableContainer sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'auto' }}>
        <Table stickyHeader>
          <TableHeader order={order} orderBy={orderBy} onRequestSort={handleRequestSort} visibleColumns={visibleColumns} />
          <TableHead>
            <TableRow>
              {headCells.filter((h) => visibleColumns[h.id]).map((headCell) => (
                <TableCell key={headCell.id} sx={{ minWidth: 140 }}>
                  <TextField
                    placeholder={`Search ${headCell.label}`}
                    value={filters[headCell.id] || ''}
                    onChange={handleFilterChange(headCell.id)}
                    size="small"
                    fullWidth
                  />
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {leasing.map((row) => (
              <TableRow key={row.id} hover>
                {headCells.filter((h) => visibleColumns[h.id]).map((h) => (
                  <TableCell key={h.id} sx={{ minWidth: 140 }}>
                    {mapRowData(row, h.id)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems="center" justifyContent="space-between" sx={{ mt: 2 }}>
        <Typography variant="body2">Page {pageNumber} of {totalPages}</Typography>
        <Pagination count={totalPages} page={pageNumber} onChange={handlePageChange} color="primary" />
      </Stack>
    </Box>
  );
}
