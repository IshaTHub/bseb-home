import { adminConfig } from './admin.config';
import { employeeConfig } from './employee.config';
import { vendorConfig } from './vendor.config';
import { financeConfig } from './finance.config';


export const ROLE_CONFIGS = {
    admin: adminConfig,
    employee: employeeConfig,
    vendor: vendorConfig,
    finance: financeConfig,
};


export const getRoleConfig = (role) => {
    const normalizedRole = role?.toLowerCase();
    return ROLE_CONFIGS[normalizedRole] || employeeConfig; // Default to employee
};

// Helper function to check if role has feature
export const hasFeature = (role, feature) => {
    const config = getRoleConfig(role);
    return config.features?.[feature] || false;
};

// Helper function to check if role can access endpoint
export const canAccessEndpoint = (role, endpoint) => {
    const config = getRoleConfig(role);
    return config.apiEndpoints?.[endpoint] || false;
};