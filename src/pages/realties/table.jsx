import { useEffect, useState } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Papa from 'papaparse';
import PropTypes from 'prop-types';
import {
  Box,
  Stack,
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
  Button,
  Menu,
  MenuItem,
  Checkbox,
  ListItemText,
  FormControl,
  InputLabel,
  Select
} from '@mui/material';
import { useNavigate } from 'react-router';

const headCells = [
  { id: 'image', label: 'Image', align: 'left', sortable: false },
  { id: 'listing_id', label: 'List ID', align: 'left', sortable: true },
  { id: 'price', label: 'Price', align: 'left', sortable: true },
  { id: 'province', label: 'Province', align: 'left', sortable: true },
  { id: 'type', label: 'Type', align: 'left', sortable: true },
  { id: 'bedrooms', label: 'Bedrooms', align: 'left', sortable: true },
  { id: 'bathrooms', label: 'Bathrooms', align: 'left', sortable: true }
];

function TableHeader({ order, orderBy, onRequestSort, visibleColumns }) {
  const createSortHandler = (property) => () => {
    onRequestSort(property);
  };
  return (
    <TableHead>
      <TableRow>
        {headCells.map(
          (headCell) =>
            visibleColumns.includes(headCell.id) && (
              <TableCell key={headCell.id} align={headCell.align}>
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
            )
        )}
      </TableRow>
    </TableHead>
  );
}

TableHeader.propTypes = {
  order: PropTypes.string,
  orderBy: PropTypes.string,
  onRequestSort: PropTypes.func,
  visibleColumns: PropTypes.array
};

export default function RealtyTable() {
  const [listings, setListings] = useState([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [orderBy, setOrderBy] = useState('listing_id');
  const [order, setOrder] = useState('asc');
  const [pageSize, setPageSize] = useState(10);
  const [anchorEl, setAnchorEl] = useState(null);
  const [visibleColumns, setVisibleColumns] = useState(headCells.map((c) => c.id));
  const open = Boolean(anchorEl);
  const [filters, setFilters] = useState({
    price: '',
    province: '',
    type: '',
    bedrooms: '',
    bathrooms: '',
    listing_id: ''
  });
  const navigate = useNavigate();

  const fetchListings = async (all = false) => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_APP_API_URL}/api/realties`, {
        params: {
          page: all ? 1 : pageNumber,
          pagesize: all ? 99999 : pageSize,
          orderby: `${orderBy} ${order}`,
          price: filters.price,
          province: filters.province,
          type: filters.type,
          bedrooms: filters.bedrooms,
          bathrooms: filters.bathrooms,
          id: filters.listing_id
        },
        headers: { Accept: 'application/json' }
      });
      const data = response.data.data;
      setListings(data);
      if (!all) {
        setTotalPages(Math.ceil(response.data.total / pageSize));
      }
      return data;
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  useEffect(() => {
    fetchListings();
  }, [pageNumber, orderBy, order, pageSize]);

  useEffect(() => {
    const token = localStorage.getItem('rm_api_token');
    if (!token) navigate('/');
  }, [navigate]);

  useEffect(() => {
    const delay = setTimeout(() => {
      setPageNumber(1);
      fetchListings();
    }, 500);
    return () => clearTimeout(delay);
  }, [filters]);

  const handlePageChange = (_, value) => setPageNumber(value);
  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };
  const handleColumnClick = (e) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);
  const handleColumnToggle = (columnId) => {
    setVisibleColumns((prev) =>
      prev.includes(columnId) ? prev.filter((col) => col !== columnId) : [...prev, columnId]
    );
  };
  const handleFilterChange = (field) => (e) => setFilters((prev) => ({ ...prev, [field]: e.target.value }));

  const exportPDF = async () => {
    const allListings = await fetchListings(true);
    const doc = new jsPDF('l', 'pt', 'a4');
    doc.setFontSize(18);
    doc.text('Realty Listings — Master Export', 40, 40);
    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 40, 60);
    const activeCols = headCells.filter((h) => visibleColumns.includes(h.id) && h.id !== 'image');
    const headers = [activeCols.map((col) => col.label)];
    const rows = allListings.map((listing) =>
      activeCols.map((col) => {
        switch (col.id) {
          case 'listing_id':
            return listing.listing_id || '--';
          case 'price':
            return listing.price ? `$ ${listing.price}` : '--';
          case 'province':
            return listing.province || '--';
          case 'type':
            return listing.type || '--';
          case 'bedrooms':
            return listing.bedrooms || '--';
          case 'bathrooms':
            return listing.bathrooms || '--';
          default:
            return '--';
        }
      })
    );
    autoTable(doc, {
      head: headers,
      body: rows,
      startY: 80,
      styles: { fontSize: 8, cellPadding: 4 },
      headStyles: { fillColor: [30, 64, 175], textColor: 255 }
    });
    doc.save(`realties_export_${new Date().toLocaleString().replace(/[:,]/g, '')}.pdf`);
  };

  const exportCSV = async () => {
    const allListings = await fetchListings(true);
    const csvData = allListings.map((listing) => ({
      'List ID': listing.listing_id,
      Price: listing.price,
      Province: listing.province,
      Type: listing.type,
      Bedrooms: listing.bedrooms,
      Bathrooms: listing.bathrooms
    }));
    const activeLabels = headCells.filter((h) => visibleColumns.includes(h.id) && h.id !== 'image').map((h) => h.label);
    const filtered = csvData.map((row) => {
      const obj = {};
      Object.keys(row).forEach((key) => {
        if (activeLabels.includes(key)) obj[key] = row[key];
      });
      return obj;
    });
    const csv = Papa.unparse(filtered);
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `realties_export_${new Date().toLocaleString().replace(/[:,]/g, '')}.csv`;
    link.click();
  };

  return (
    <Box>
      <Stack spacing={1} sx={{ mb: 2 }}>
        <Typography variant="h5">Realty Listings</Typography>
        <Typography variant="body2" color="text.secondary">
          Manage page size, column visibility, and export options.
        </Typography>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel id="page-size-label">Rows per page</InputLabel>
          <Select
            labelId="page-size-label"
            label="Rows per page"
            value={pageSize}
            onChange={(e) => setPageSize(e.target.value)}
          >
            {[10, 20, 30, 50, 100].map((opt) => (
              <MenuItem key={opt} value={opt}>
                {opt}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Button variant="outlined" onClick={handleColumnClick}>
          Columns
        </Button>
        <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
          {headCells.map((cell) => (
            <MenuItem key={cell.id} onClick={() => handleColumnToggle(cell.id)}>
              <Checkbox checked={visibleColumns.includes(cell.id)} />
              <ListItemText primary={cell.label} />
            </MenuItem>
          ))}
        </Menu>

        <Box sx={{ flexGrow: 1 }} />

        <Stack direction="row" spacing={1}>
          <Button variant="contained" onClick={exportPDF}>
            Export PDF
          </Button>
          <Button variant="contained" onClick={exportCSV}>
            Export CSV
          </Button>
        </Stack>
      </Stack>

      <TableContainer sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflowX: 'auto' }}>
        <Table>
          <TableHeader order={order} orderBy={orderBy} onRequestSort={handleRequestSort} visibleColumns={visibleColumns} />
          <TableHead>
            <TableRow>
              {headCells
                .filter((h) => visibleColumns.includes(h.id))
                .map((headCell) => (
                  <TableCell key={headCell.id}>
                    {headCell.id !== 'image' ? (
                      <TextField
                        placeholder={`Search ${headCell.label}`}
                        value={filters[headCell.id] || ''}
                        onChange={handleFilterChange(headCell.id)}
                        size="small"
                        fullWidth
                      />
                    ) : null}
                  </TableCell>
                ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {listings.map((row) => (
              <TableRow key={row.listing_id}>
                {visibleColumns.includes('image') && (
                  <TableCell>
                    <img
                      src={row.photo_url || '/placeholder.jpg'}
                      alt="Realty"
                      width={50}
                      height={50}
                      style={{ borderRadius: 4 }}
                    />
                  </TableCell>
                )}
                {visibleColumns.includes('listing_id') && (
                  <TableCell>
                    {row.listing_url ? (
                      <a href={row.listing_url} target="_blank" rel="noopener noreferrer">
                        {row.listing_id}
                      </a>
                    ) : (
                      row.listing_id || '--'
                    )}
                  </TableCell>
                )}
                {visibleColumns.includes('price') && <TableCell>$ {row.price || '--'}</TableCell>}
                {visibleColumns.includes('province') && <TableCell>{row.province || '--'}</TableCell>}
                {visibleColumns.includes('type') && <TableCell>{row.type || '--'}</TableCell>}
                {visibleColumns.includes('bedrooms') && <TableCell>{row.bedrooms || '--'}</TableCell>}
                {visibleColumns.includes('bathrooms') && <TableCell>{row.bathrooms || '--'}</TableCell>}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems="center" justifyContent="space-between" sx={{ mt: 2, gap: 1.5 }}>
        <Typography variant="body2" color="text.secondary">
          Page {pageNumber} of {totalPages}
        </Typography>
        <Pagination count={totalPages} page={pageNumber} onChange={handlePageChange} color="primary" />
      </Stack>
    </Box>
  );
}
