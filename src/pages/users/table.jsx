import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';

// material-ui
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Pagination from '@mui/material/Pagination';
import TableSortLabel from '@mui/material/TableSortLabel';

// project imports
import Dot from 'components/@extended/Dot';

// ==============================|| TABLE HEAD ||============================== //

const headCells = [
  { id: 'UserID', align: 'left', label: 'User ID', sortable: true },
  { id: 'Username', align: 'left', label: 'Username', sortable: true },
  { id: 'Name', align: 'left', label: 'Full Name', sortable: true },
  { id: 'IsActive', align: 'center', label: 'Status', sortable: true },
  { id: 'Email', align: 'left', label: 'Email', sortable: true }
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

// ==============================|| USER STATUS DOT ||============================== //

function UserStatus({ status }) {
  const color = status ? 'success' : 'error';
  const title = status ? 'Active' : 'Inactive';

  return (
    <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
      <Dot color={color} />
      <Typography>{title}</Typography>
    </Stack>
  );
}

UserStatus.propTypes = { status: PropTypes.bool };

// ==============================|| MAIN COMPONENT ||============================== //

export default function OrderTable() {
  const [users, setUsers] = useState([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [orderBy, setOrderBy] = useState('TenantID');
  const [order, setOrder] = useState('asc');
  const pageSize = 25;


  const fetchUsers = async () => {
    try {
      const orderQuery = `${orderBy}${order === 'desc' ? ' DESC' : ''}`;
      const response = await axios.get(
        `${import.meta.env.VITE_APP_API_URL}/users?pagenumber=${page}&pagesize=${pageSize}&orderby=${encodeURIComponent(orderQuery)}`, 
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-RM12Api-ApiToken': `${import.meta.env.VITE_APP_TOKEN}`,
          }
        }
      );
      setUsers(response.data);

      const totalResults = parseInt(response.headers['x-total-results'] || '0', 10);
      setTotalPages(Math.ceil(totalResults / pageSize));
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };
  
  useEffect(() => {
    fetchUsers(pageNumber);
  }, [pageNumber, orderBy, order]);

  const handlePageChange = (event, value) => {
    setPageNumber(value);
  };
  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  return (
    <Box>
      <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
        <Table aria-labelledby="tableTitle">
          <TableHeader order={order} orderBy={orderBy} onRequestSort={handleRequestSort} />
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.UserID} hover tabIndex={-1}>
                <TableCell>
                  <Link component={RouterLink} to={`/Tenants/${user.UserID}`} color="secondary">
                    {user.UserID}
                  </Link>
                </TableCell>
                <TableCell>{user.Username || '-'}</TableCell>
                <TableCell>{user.Name || '-'}</TableCell>
                <TableCell align="center">
                  <UserStatus status={user.IsActive} />
                </TableCell>
                <TableCell>{user.Email || '-'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Stack direction="row" justifyContent="center" sx={{ mt: 2 }}>
        <Pagination count={totalPages} page={pageNumber} onChange={handlePageChange} color="primary" />
      </Stack>
    </Box>
  );
}
