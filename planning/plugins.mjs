// Bundle the upstream JWT verifier without changing the stock Worker entry point.
import headerAuth from '../examples/host-plugins/header-auth.mjs';
export default { 'header-auth': headerAuth };
