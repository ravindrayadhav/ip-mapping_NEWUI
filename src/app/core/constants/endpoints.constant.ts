export const ENDPOINTS = {
  URL_APP_LOGIN: 'AccessManagementNew?reportType=login',
  GET_VPMN_COUNTRY: 'CountryNetworkDetailServlet?reportType=getCountryDetail',
  URL_GET_Origineting:'TracerManagement?reportType=getDeviceIpsByType&originatingType=',
  URL_Get_tracer:'TracerManagement?reportType=getTracerDetails',
  URL_GET_ALL_EMAIL:'UserServlet?reportType=getActiveEmails',
  URL_SENT_EMAIL_API_DATA:'SendEmailServlet?',

  //device management
  URL_GET_DEVICE_MANAGEMENT_DATA:'DeviceManagementServlet?reportType=getDeviceManagementDetails',
  URL_Delete_Tracer:'TracerManagement?reportType=deleteTrackerRecord',
  URL_ADD_DEVICE_MANAGEMENT_DATA:'DeviceManagementServlet?reportType=insertDeviceManagementDetails',
  URL_UPDATE_DEVICE_MANAGEMENT_DATA:'DeviceManagementServlet?reportType=updateDeviceManagementDetails',
  URL_DELETE_DEVICE_MANAGEMENT_DATA:'DeviceManagementServlet?reportType=deleteDeviceRecord'
} as const;
// Type-safe key
export type EndpointKey = keyof typeof ENDPOINTS;
