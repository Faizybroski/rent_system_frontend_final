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
  { id: 'id', label: 'ID', align: 'left', sortable: true },
  { id: 'amount', label: 'Amount', align: 'left', sortable: true },
  { id: 'effective_date', label: 'Effective Date', align: 'left', sortable: true },
  { id: 'short_name', label: 'Tenant Name', align: 'left', sortable: true },
  { id: 'leasing_agent', label: 'Leasing Agent', align: 'left', sortable: false }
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

export default function UnitsTable() {
  const [units, setUnits] = useState([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [orderBy, setOrderBy] = useState('id');
  const [order, setOrder] = useState('asc');
  const pageSize = 10;

  const [filters, setFilters] = useState({
    amount: '',
    effective_date: '',
    tenant_name: '',
    leasing_agent: ''
  });

  const navigate = useNavigate();

  const fetchUnits = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_APP_API_URL}/api/units`, {
        params: {
          page: pageNumber,
          pagesize: pageSize,
          orderby: `${orderBy} ${order}`,
          ...filters
        },
        headers: {
          Accept: 'application/json'
        }
      });
      setUnits(response.data.data);
      setTotalPages(Math.ceil(response.data.total / pageSize));
    } catch (error) {
      console.error('Error fetching unit rents:', error);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('rm_api_token');
    if (!token) {
      navigate('/');
    }
  }, [navigate]);

  useEffect(() => {
    fetchUnits();
  }, [pageNumber, orderBy, order]);

  useEffect(() => {
    const delay = setTimeout(() => {
      fetchUnits();
    }, 500);
    return () => clearTimeout(delay);
  }, [filters]);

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
        Unit Rent Listing
      </Typography>

      <TableContainer sx={{ border: '1px solid #ccc', borderRadius: 2 }}>
        <Table>
          <TableHeader order={order} orderBy={orderBy} onRequestSort={handleRequestSort} />
          <TableHead>
            <TableRow>
              <TableCell />
              <TableCell>
                <TextField
                  placeholder="Search Amount"
                  value={filters.amount}
                  onChange={handleFilterChange('amount')}
                  size="small"
                  fullWidth
                />
              </TableCell>
              <TableCell>
                <TextField
                  placeholder="Search Date"
                  value={filters.effective_date}
                  onChange={handleFilterChange('effective_date')}
                  size="small"
                  fullWidth
                />
              </TableCell>
              <TableCell>
                <TextField
                  placeholder="Search Tenant"
                  value={filters.tenant_name}
                  onChange={handleFilterChange('tenant_name')}
                  size="small"
                  fullWidth
                />
              </TableCell>
              <TableCell>
                <TextField
                  placeholder="Search Agent"
                  value={filters.leasing_agent}
                  onChange={handleFilterChange('leasing_agent')}
                  size="small"
                  fullWidth
                />
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {units.map((unit) => (
              <TableRow key={unit.id} hover>
                <TableCell>{unit.id || '--'}</TableCell>
                <TableCell>$ {unit.amount || '--'}</TableCell>
                <TableCell>{unit.effective_date || '--'}</TableCell>
                <TableCell>{unit.tenant?.short_name || '--'}</TableCell>
                <TableCell>{unit.tenant?.leasing_agent || '--'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Stack direction="row" justifyContent="center" sx={{ mt: 3 }}>
        <Pagination count={totalPages} page={pageNumber} onChange={handlePageChange} color="primary" />
      </Stack>
    </Box>
  );
}
