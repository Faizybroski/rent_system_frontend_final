import { useEffect, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ListSubheader } from '@mui/material';
import axios from 'axios';
import PropTypes from 'prop-types';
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
  { id: 'short_name', label: 'Short Name', align: 'left', sortable: true },
  { id: 'address', label: 'Address', align: 'left', sortable: true },
  { id: 'leasing_agent', label: 'Leasing Agent', align: 'left', sortable: true },
  { id: 'brokerage', label: 'Brokerage', align: 'left', sortable: true },
  { id: 'location', label: 'Location', align: 'left', sortable: true },
  { id: 'property', label: 'Property', align: 'left', sortable: true },
  { id: 'bedrooms', label: 'Bedrooms', align: 'left', sortable: true },
  { id: 'bathrooms', label: 'Bathrooms', align: 'left', sortable: true },
  { id: 'sqft', label: 'SQFT', align: 'left', sortable: true },
  { id: 'suite_status', label: 'Suite Status', align: 'left', sortable: true },
  { id: 'onsite_property_manager', label: 'Onsite Property Manager', align: 'left', sortable: true },
  { id: 'leasing_out', label: 'Lease Out', align: 'left', sortable: true },
  { id: 'move_in_date', label: 'Move In Date', align: 'left', sortable: true },
  { id: 'mra_agent', label: 'MAR Agent', align: 'left', sortable: true },
  { id: 'client_experience_specialist', label: 'Client Experience Specialist', align: 'left', sortable: true },
  { id: 'client_experience_representative', label: 'Client Experience Representative', align: 'left', sortable: true },
  { id: 'client_experience_representative_2', label: 'Client Experience Representative 2', align: 'left', sortable: true },
  { id: 'balcony', label: 'Balcony', align: 'left', sortable: true },
  { id: 'as_of_date', label: 'As of Dates', align: 'left', sortable: true },
  { id: 'dom', label: 'DOM', align: 'left', sortable: true },
  { id: 'availability', label: 'Availability', align: 'left', sortable: true },
  { id: 'ecc', label: 'ECC', align: 'left', sortable: true },
  { id: 'parking_1', label: 'Parking 1', align: 'left', sortable: true },
  { id: 'parking_2', label: 'Parking 2', align: 'left', sortable: true },
  { id: 'locker_1', label: 'Locker 1', align: 'left', sortable: true },
  { id: 'locker_2', label: 'Locker 2', align: 'left', sortable: true },
  { id: 'a_list_comment', label: 'A List Comment', align: 'left', sortable: true },
  { id: 'utilities', label: 'Utilities', align: 'left', sortable: true },
  { id: 'utilities_providers', label: 'Utilities Providers', align: 'left', sortable: true },
  { id: 'market_rent_amount', label: 'Market Rent Amounts', align: 'left', sortable: true },
  { id: 'rent_sf', label: 'Rent / SF', align: 'left', sortable: true },
  { id: 'mls_rent', label: 'MLS Rent', align: 'left', sortable: true },
  { id: 'mls_dom', label: 'MLS DOM', align: 'left', sortable: true },
  { id: 'mls', label: 'MLS', align: 'left', sortable: true },
  { id: 'show_on_mls_date', label: 'Show on MLS Date', align: 'left', sortable: true }
];

function TableHeader({ order, orderBy, onRequestSort, visibleColumns }) {
  const createSortHandler = (property) => (event) => onRequestSort(event, property);
  return (
    <TableHead>
      <TableRow>
        {headCells
          .filter((h) => visibleColumns[h.id])
          .map((headCell) => (
            <TableCell key={headCell.id} align={headCell.align} sx={{ minWidth: 140, whiteSpace: 'normal', wordWrap: 'break-word' }}>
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

TableHeader.propTypes = {
  order: PropTypes.string,
  orderBy: PropTypes.string,
  onRequestSort: PropTypes.func,
  visibleColumns: PropTypes.object
};

export default function BuildingsHistoriesTable() {
  const [buildings, setBuildings] = useState([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [orderBy, setOrderBy] = useState('short_name');
  const [order, setOrder] = useState('asc');
  const [pageSize, setPageSize] = useState(10);
  const [columnsMenuAnchor, setColumnsMenuAnchor] = useState(null);
  const [visibleColumns, setVisibleColumns] = useState(headCells.reduce((acc, h) => ({ ...acc, [h.id]: true }), {}));
  const [filters, setFilters] = useState(headCells.reduce((acc, h) => ({ ...acc, [h.id]: '' }), {}));
  const [availabilityDaysFilter, setAvailabilityDaysFilter] = useState('');
  const navigate = useNavigate();

  const fetchBuildings = async (all = false) => {
    const response = await axios.get(`${import.meta.env.VITE_APP_API_URL}/api/buildings/histories`, {
      params: {
        page: all ? 1 : pageNumber,
        pagesize: all ? 99999 : pageSize,
        orderby: `${orderBy} ${order}`,
        ...filters,
        availability_days: availabilityDaysFilter
      },
      headers: { Accept: 'application/json' }
    });
    if (!all) {
      setBuildings(response.data.data);
      setTotalPages(Math.ceil(response.data.total / (pageSize || 1)));
    }
    return response.data.data;
  };

  const mapRowData = (b, field) => {
    switch (field) {
      case 'short_name':
        return b.details_url ? (
          <a href={b.details_url || '#'} target="_blank" rel="noopener noreferrer">
            {b.short_name || '--'}
          </a>
        ) : (
          b.short_name || '--'
        );
      case 'address':
        return b.address?.full_address || '--';
      case 'leasing_agent':
        return b.leasing_agent || '--';
      case 'brokerage':
        return b.brokerage?.name || '--';
      case 'location':
        return b.address?.location || '--';
      case 'property':
        return b.address?.property || '--';
      case 'bedrooms':
        return b.address?.beds || '--';
      case 'bathrooms':
        return b.address?.baths || '--';
      case 'sqft':
        return b.address?.sf || '--';
      case 'suite_status':
        return b.address?.suite || '--';
      case 'onsite_property_manager':
        return b.address?.onsite_property_management || '--';
      case 'leasing_out':
        return b.leasing_out || '--';
      case 'move_in_date':
        return b.move_in_date || '--';
      case 'mra_agent':
        return b.mra_agent || '--';
      case 'client_experience_specialist':
        return b.client_experience_specialist || '--';
      case 'client_experience_representative':
        return b.client_experience_representative || '--';
      case 'client_experience_representative_2':
        return b.client_experience_representative_2 || '--';
      case 'balcony':
        return b.address?.balcony || '--';
      case 'as_of_date':
        return b.unit_rent?.effective_date || b.market_rent?.effective_date || '--';
      case 'dom':
        return b.dom || '--';
      case 'availability':
        return b.availability || '--';
      case 'ecc':
        return b.ecc || '--';
      case 'parking_1':
        return b.parking_1 || '--';
      case 'parking_2':
        return b.parking_2 || '--';
      case 'locker_1':
        return b.locker_1 || '--';
      case 'locker_2':
        return b.locker_2 || '--';
      case 'a_list_comment':
        return b.a_list_comment || '--';
      case 'utilities':
        return b.utilities || '--';
      case 'utilities_providers':
        return b.utilities_providers || '--';
      case 'market_rent_amount':
        return b.market_rent?.amount !== undefined ? '$ ' + b.market_rent.amount : 'No Value';
      case 'rent_sf':
        return b.rent_sf || '--';
      case 'mls_rent':
        return b.mls_rent ? '$ ' + Number(b.mls_rent).toFixed(2) : '$ --';
      case 'mls_dom':
        return b.mls_dom || '--';
      case 'mls':
        return b.mls || '--';
      case 'show_on_mls_date':
        return b.show_on_mls_date || '--';
      default:
        return '--';
    }
  };
  const exportPDF = async () => {
    const allBuildings = await fetchBuildings(true);
    const doc = new jsPDF('l', 'pt', 'a3');
    doc.setFontSize(16);
    doc.text('Residential & Commercial Units — Master Listing', 40, 40);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 40, 60);
    const activeCols = headCells.filter((h) => visibleColumns[h.id]);
    const shortLabels = {
      short_name: 'Short',
      address: 'Address',
      leasing_agent: 'Leasing Agent',
      brokerage: 'Brokerage',
      location: 'Location',
      property: 'Property',
      bedrooms: 'Beds',
      bathrooms: 'Baths',
      sqft: 'SQFT',
      suite_status: 'Status',
      onsite_property_manager: 'Manager',
      leasing_out: 'Lease',
      move_in_date: 'Move In',
      mra_agent: 'MAR Agent',
      client_experience_specialist: 'CES',
      client_experience_representative: 'CER1',
      client_experience_representative_2: 'CER2',
      balcony: 'Balcony',
      as_of_date: 'As of',
      dom: 'DOM',
      availability: 'Avail',
      ecc: 'ECC',
      parking_1: 'P1',
      parking_2: 'P2',
      locker_1: 'L1',
      locker_2: 'L2',
      a_list_comment: 'A-List',
      utilities: 'Utils',
      utilities_providers: 'Providers',
      market_rent_amount: 'Rent',
      rent_sf: '$/SF',
      mls_rent: 'MLS Rent',
      mls_dom: 'MLS DOM',
      mls: 'MLS',
      show_on_mls_date: 'MLS Date'
    };
    const headers = [activeCols.map((h) => shortLabels[h.id] || h.label)];
    const rows = allBuildings.map((b) => activeCols.map((h) => (h.id === 'short_name' ? b.short_name || '--' : mapRowData(b, h.id))));
    const colWidths = {};
    activeCols.forEach((col) => {
      colWidths[col.id] = 40;
    });
    autoTable(doc, {
      head: headers,
      body: rows,
      startY: 80,
      styles: { fontSize: 6, cellPadding: 3, overflow: 'linebreak' },
      headStyles: { fillColor: [30, 64, 175], textColor: 255 },
      columnStyles: colWidths
    });
    const filename = `buildings_master_listing_${new Date().toISOString().replace(/[:.]/g, '')}.pdf`;
    doc.save(filename);
  };

  const exportToCSV = async () => {
    const allBuildings = await fetchBuildings(true);
    const csvData = allBuildings.map((b) => {
      const row = {};
      headCells.forEach((h) => {
        row[h.label] = h.id === 'short_name' ? b.short_name || '--' : mapRowData(b, h.id);
      });
      return row;
    });
    const activeLabels = headCells.filter((h) => visibleColumns[h.id]).map((h) => h.label);
    const mapped = csvData.map((row) => {
      const out = {};
      Object.keys(row).forEach((k) => {
        if (activeLabels.includes(k)) out[k] = row[k];
      });
      return out;
    });
    const csv = Papa.unparse(mapped);
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    const filename = `buildings_master_listing_${new Date().toLocaleString().replace(/[:,]/g, '')}.csv`;
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  useEffect(() => {
    const token = localStorage.getItem('rm_api_token');
    if (!token) navigate('/');
  }, [navigate]);

  useEffect(() => {
    fetchBuildings();
  }, [pageNumber, orderBy, order, pageSize, availabilityDaysFilter]);

  useEffect(() => {
    const delay = setTimeout(() => {
      setPageNumber(1);
      fetchBuildings();
    }, 500);
    return () => clearTimeout(delay);
  }, [filters]);

  const handlePageChange = (event, value) => setPageNumber(value);
  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleFilterChange = (field) => (e) => {
    setFilters((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const openColumnsMenu = (e) => setColumnsMenuAnchor(e.currentTarget);
  const closeColumnsMenu = () => setColumnsMenuAnchor(null);
  const toggleColumn = (id) => {
    setVisibleColumns((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <Box>
      <Stack spacing={1} sx={{ mb: 2 }}>
        <Typography variant="h5">Buildings History Listing</Typography>
        <Typography variant="body2" color="text.secondary">
          Manage page size, column visibility, availability filter, and export options.
        </Typography>
      </Stack>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center" sx={{ mb: 2, gap: 1.5 }}>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel id="page-size-label">Rows per page</InputLabel>
          <Select labelId="page-size-label" label="Rows per page" value={pageSize} onChange={(e) => setPageSize(e.target.value)}>
            {[10, 20, 30, 50, 100].map((opt) => (
              <MenuItem key={opt} value={opt}>
                {opt}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel id="availability-filter-label">Availability (Days)</InputLabel>
          <Select
            labelId="availability-filter-label"
            label="Availability (Days)"
            value={availabilityDaysFilter}
            onChange={(e) => setAvailabilityDaysFilter(e.target.value)}
          >
            <ListSubheader>Future Availability</ListSubheader>
            <MenuItem value="future_0_15">0-15 days</MenuItem>
            <MenuItem value="future_16_30">16-30 days</MenuItem>
            <MenuItem value="future_31_60">31-60 days</MenuItem>
            <MenuItem value="future_61_plus">61+ days</MenuItem>

            <ListSubheader>Past Availability</ListSubheader>
            <MenuItem value="past_0_30">0-30 days</MenuItem>
            <MenuItem value="past_31_60">31-60 days</MenuItem>
            <MenuItem value="past_61_plus">61+ days</MenuItem>
          </Select>
        </FormControl>

        <Button variant="outlined" onClick={openColumnsMenu}>
          Columns
        </Button>
        <Menu anchorEl={columnsMenuAnchor} open={Boolean(columnsMenuAnchor)} onClose={closeColumnsMenu}>
          <Box sx={{ px: 1.5, py: 1 }}>
            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
              Toggle Columns
            </Typography>
          </Box>
          <Divider />
          {headCells.map((h) => (
            <MenuItem key={h.id} onClick={() => toggleColumn(h.id)}>
              <FormControlLabel control={<Checkbox checked={visibleColumns[h.id]} />} label={h.label} />
            </MenuItem>
          ))}
        </Menu>
        <Box sx={{ flexGrow: 1 }} />
        <Stack direction="row" spacing={1}>
          <Button variant="contained" onClick={exportPDF}>
            Export PDF
          </Button>
          <Button variant="contained" onClick={exportToCSV}>
            Export CSV
          </Button>
        </Stack>
      </Stack>
      <TableContainer sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'auto' }}>
        <Table stickyHeader>
          <TableHeader order={order} orderBy={orderBy} onRequestSort={handleRequestSort} visibleColumns={visibleColumns} />
          <TableHead>
            <TableRow>
              {headCells
                .filter((h) => visibleColumns[h.id])
                .map((headCell) => (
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
            {buildings.map((building) => (
              <TableRow key={building.id} hover>
                {headCells
                  .filter((h) => visibleColumns[h.id])
                  .map((h) => (
                    <TableCell key={h.id} sx={{ minWidth: 140, whiteSpace: 'normal', wordWrap: 'break-word' }}>
                      {mapRowData(building, h.id)}
                    </TableCell>
                  ))}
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
