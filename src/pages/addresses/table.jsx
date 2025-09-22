import { useEffect, useState } from 'react';
import axios from 'axios';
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
  TextField
} from '@mui/material';
import { useNavigate } from 'react-router';

const headCells = [
  { id: 'id', label: 'ID', align: 'left', sortable: true, searchable: false },
  { id: 'location', label: 'Location', align: 'left', sortable: true, searchable: true },
  { id: 'property', label: 'Property', align: 'left', sortable: true, searchable: true },
  { id: 'full_address', label: 'Full Address', align: 'left', sortable: false, searchable: true },
  { id: 'suite', label: 'Suite', align: 'left', sortable: false, searchable: true },
  { id: 'beds', label: 'Beds', align: 'center', sortable: false, searchable: true },
  { id: 'baths', label: 'Baths', align: 'center', sortable: false, searchable: true },
  { id: 'sf', label: 'Sq Ft', align: 'center', sortable: false, searchable: true },
  { id: 'parking_locker', label: 'Parking/Locker', align: 'center', sortable: false, searchable: true },
  { id: 'balcony', label: 'Balcony', align: 'center', sortable: false, searchable: true },
  { id: 'onsite_property_management', label: 'Onsite Mgmt', align: 'center', sortable: false, searchable: true }
];

function TableHeader({ order, orderBy, onRequestSort }) {
  const createSortHandler = (property) => (event) => {
    onRequestSort(event, property);
  };

  return (
    <TableHead>
      <TableRow>
        {headCells.map((headCell) => (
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
        ))}
      </TableRow>
    </TableHead>
  );
}

TableHeader.propTypes = {
  order: PropTypes.string,
  orderBy: PropTypes.string,
  onRequestSort: PropTypes.func
};

export default function AddressesTable() {
  const [addresses, setAddresses] = useState([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [orderBy, setOrderBy] = useState('id');
  const [order, setOrder] = useState('asc');
  const navigate = useNavigate();
  const pageSize = 10;

  const [filters, setFilters] = useState({
    location: '',
    property: '',
    full_address: '',
    suite: '',
    beds: '',
    baths: '',
    sf: '',
    parking_locker: '',
    balcony: '',
    onsite_property_management: ''
  });

  const fetchAddresses = async () => {
    try {
      const filteredParams = {};
      Object.entries(filters).forEach(([key, val]) => {
        if (val.trim() !== '') filteredParams[key] = val;
      });

      const response = await axios.get(`${import.meta.env.VITE_APP_API_URL}/api/addresses`, {
        params: {
          page: pageNumber,
          pagesize: pageSize,
          orderby: `${orderBy} ${order}`,
          ...filteredParams
        },
        headers: { Accept: 'application/json' }
      });

      setAddresses(response.data.data);
      setTotalPages(Math.ceil(response.data.total / pageSize));
    } catch (error) {
      console.error('Error fetching addresses:', error);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, [pageNumber, orderBy, order]);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      setPageNumber(1);
      fetchAddresses();
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [filters]);

  useEffect(() => {
    const token = localStorage.getItem('rm_api_token');
    if (!token) {
      navigate('/');
    }
  }, [navigate]);

  const handlePageChange = (event, value) => {
    setPageNumber(value);
  };

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleFilterChange = (field) => (e) => {
    setFilters((prev) => ({
      ...prev,
      [field]: e.target.value
    }));
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Addresses Listing
      </Typography>

      <TableContainer sx={{ border: '1px solid #ccc', borderRadius: 2 }}>
        <Table>
          <TableHeader order={order} orderBy={orderBy} onRequestSort={handleRequestSort} />

          <TableHead>
            <TableRow>
              <TableCell />
              {headCells.slice(1).map((headCell) => (
                <TableCell key={headCell.id} align={headCell.align}>
                  {headCell.searchable ? (
                    <TextField
                      placeholder={`Search ${headCell.label}`}
                      value={filters[headCell.id]}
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
            {addresses.length > 0 ? (
              addresses.map((address) => (
                <TableRow key={address.id} hover>
                  <TableCell>{address.id || '--'}</TableCell>
                  <TableCell>{address.location || '--'}</TableCell>
                  <TableCell>{address.property || '--'}</TableCell>
                  <TableCell>{address.full_address || '--'}</TableCell>
                  <TableCell>{address.suite || '--'}</TableCell>
                  <TableCell align="center">{address.beds || '--'}</TableCell>
                  <TableCell align="center">{address.baths || '--'}</TableCell>
                  <TableCell align="center">{address.sf || '--'}</TableCell>
                  <TableCell align="center">{address.parking_locker || '--'}</TableCell>
                  <TableCell align="center">{address.balcony || '--'}</TableCell>
                  <TableCell align="center">{address.onsite_property_management || '--'}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={11} align="center">
                  No addresses found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Stack direction="row" justifyContent="center" sx={{ mt: 3 }}>
        <Pagination count={totalPages} page={pageNumber} onChange={handlePageChange} color="primary" />
      </Stack>
    </Box>
  );
}
