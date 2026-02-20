
const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({

  name: 'ROAMER_SMS',

  //Here we are exposing the routes file instead of the module file
  // This allows us to lazy load the routes and their associated components
  // without loading the entire module upfront.
  // This is especially useful in micro-frontend architectures.
  // Make sure the path is correct relative to the webpack.config.js file
  // and points to the routes file you want to expose.
  // Note: The exposed path must match the import path used in the host application.
  // For example, if the host imports from 'ROAMER_SMS/SummaryRoutes',
  // then we must expose it as './SummaryRoutes' here.
  // Also, ensure that the routes file exports the routes correctly.
  // For example: export const SUMMARY_ROUTES: Routes = [ ... ];
  // This setup allows the host application to lazy load the summary routes
  // from the ROAMER_SMS micro-frontend seamlessly.
  // Adjust the path as necessary based on your project structure.
  exposes: {
    // './SummaryRoutes': './src/app/feature/component/summaryDashboard/summary.routes.ts', // Exposing the routes file
    './AccessManagementRoutes': './src/app/feature/component/accessmanagement/accessmanagement.routes.ts',
  },

  // Shared dependencies configuration
  // Adjust shared dependencies as needed
  // for your application to avoid version conflicts.
  // Here we share all dependencies as singletons with strict versioning.
  // This ensures that only one instance of each shared dependency
  // is loaded across the micro-frontends.
  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },

});
