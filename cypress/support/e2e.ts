import './commands';
import 'cypress-mochawesome-reporter/register';

Cypress.on('uncaught:exception', (err) => {
  // Ignore detached-iframe / third-party script and Zone.js teardown errors during navigation
  if (
    err.message.includes("Cannot read properties of null (reading 'document')") ||
    err.message.includes("macroTask 'setTimeout': can not transition to 'running'")
  ) {
    return false;
  }
  return true;
});

