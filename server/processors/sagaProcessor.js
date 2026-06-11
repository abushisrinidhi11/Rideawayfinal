/**
 * Saga Processor
 * 
 * Handles Saga execution logic
 * Processes booking and payment sagas with compensation
 */

const BookingSaga = require('../services/saga/bookingSaga');
const PaymentSaga = require('../services/saga/paymentSaga');

/**
 * Process saga job
 */
async function processSagaJob(job) {
  try {
    const { sagaId, sagaType, metadata, action } = job.data;
    
    console.log(`🔄 Processing saga job: ${sagaId} - ${sagaType}`);
    
    let result;
    
    switch (action) {
      case 'retry':
        result = await processSagaRetry(sagaId, sagaType);
        break;
      default:
        result = await processSagaExecution(sagaId, sagaType, metadata);
    }
    
    console.log(`✅ Saga job processed successfully: ${sagaId}`);
    
    return result;
  } catch (error) {
    console.error('❌ Saga processing failed:', error);
    throw error;
  }
}

/**
 * Process saga execution
 */
async function processSagaExecution(sagaId, sagaType, metadata) {
  let saga;
  
  switch (sagaType) {
    case 'booking':
      saga = new BookingSaga();
      break;
    case 'payment':
      saga = new PaymentSaga();
      break;
    default:
      throw new Error(`Unknown saga type: ${sagaType}`);
  }
  
  return await saga.execute(sagaId, metadata);
}

/**
 * Process saga retry
 */
async function processSagaRetry(sagaId, sagaType) {
  let saga;
  
  switch (sagaType) {
    case 'booking':
      saga = new BookingSaga();
      break;
    case 'payment':
      saga = new PaymentSaga();
      break;
    default:
      throw new Error(`Unknown saga type: ${sagaType}`);
  }
  
  return await saga.retry(sagaId);
}

module.exports = {
  processSagaJob,
};
