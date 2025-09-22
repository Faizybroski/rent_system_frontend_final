import { lazy } from 'react';

// project imports
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';

// render- Dashboard
const DashboardDefault = Loadable(lazy(() => import('pages/dashboard/default')));

// render - pages
const Users = Loadable(lazy(() => import('pages/users/table')));
const EditProfile = Loadable(lazy(() => import('pages/profile/edit')));
const UserDetail = Loadable(lazy(() => import('pages/users/detail')));
const Suites = Loadable(lazy(() => import('pages/suites/table')));
const SuitesDetail = Loadable(lazy(() => import('pages/suites/detail')));
const Addresses = Loadable(lazy(() => import('pages/addresses/table')));
const AddressesDetail = Loadable(lazy(() => import('pages/addresses/detail')));
const Units = Loadable(lazy(() => import('pages/units/table')));
const UnitsDetail = Loadable(lazy(() => import('pages/units/detail')));
const Realties = Loadable(lazy(() => import('pages/realties/table')));
const RealtiesDetail = Loadable(lazy(() => import('pages/realties/detail')));
const Buildings = Loadable(lazy(() => import('pages/buildings/table')));
const BuildingsDetail = Loadable(lazy(() => import('pages/buildings/detail')));
const Histories = Loadable(lazy(() => import('pages/histories/table')));
const HistoriesDetail = Loadable(lazy(() => import('pages/histories/detail')));
const Leasing = Loadable(lazy(() => import('pages/leasing/table')));
const LeasingDetail = Loadable(lazy(() => import('pages/leasing/detail')));
const Brokerages = Loadable(lazy(() => import('pages/brokerages/table')));
const BrokeragesDetail = Loadable(lazy(() => import('pages/brokerages/detail')));
const Rented = Loadable(lazy(() => import('pages/rented/table')));
const RentedDetail = Loadable(lazy(() => import('pages/rented/detail')));
// render - color
const Color = Loadable(lazy(() => import('pages/component-overview/color')));
const Typography = Loadable(lazy(() => import('pages/component-overview/typography')));
const Shadow = Loadable(lazy(() => import('pages/component-overview/shadows')));

// render - sample page
const SamplePage = Loadable(lazy(() => import('pages/extra-pages/sample-page')));

// ==============================|| MAIN ROUTING ||============================== //

const MainRoutes = {
  path: '/dashboard',
  element: <DashboardLayout />,
  children: [
    {
      path: '/dashboard',
      element: <DashboardDefault />
    },
    {
      path: 'dashboard',
      children: [
        {
          path: '',
          element: <DashboardDefault />
        }
      ]
    },
    {
      path: 'profile/edit',
      element: <EditProfile />
    },
    {
      path: 'users',
      element: <Users />
    },
    {
      path: 'users/:id',
      element: <UserDetail />
    },
    {
      path: 'suites',
      element: <Suites />
    },
    {
      path: 'suites/:id',
      element: <SuitesDetail />
    },
    {
      path: 'addresses',
      element: <Addresses />
    },
    {
      path: 'addresses/:id',
      element: <AddressesDetail />
    },
    {
      path: 'units',
      element: <Units />
    },
    {
      path: 'units/:id',
      element: <UnitsDetail />
    },
    {
      path: 'realties',
      element: <Realties />
    },
    {
      path: 'realties/:id',
      element: <RealtiesDetail />
    },
    {
      path: 'buildings',
      element: <Buildings />
    },
    {
      path: 'buildings/:id',
      element: <BuildingsDetail />
    },
    {
      path: 'leasing',
      element: <Leasing />
    },
    {
      path: 'leasing/:id',
      element: <LeasingDetail />
    },
    {
      path: 'brokerages',
      element: <Brokerages />
    },
    {
      path: 'brokerages/:id',
      element: <BrokeragesDetail />
    },
     {
      path: 'histories',
      element: <Histories />
    },
    {
      path: 'histories/:id',
      element: <HistoriesDetail />
    },
    {
      path: 'rented',
      element: <Rented />
    },
    {
      path: 'rented/:id',
      element: <RentedDetail />
    },
    {
      path: 'typography',
      element: <Typography />
    },
    {
      path: 'color',
      element: <Color />
    },
    {
      path: 'shadow',
      element: <Shadow />
    },
    {
      path: 'sample-page',
      element: <SamplePage />
    }
  ]
};

export default MainRoutes;
