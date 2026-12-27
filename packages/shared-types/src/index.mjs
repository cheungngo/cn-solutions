export const ClinicEvent = Object.freeze({
  QUEUE_CREATED: 'queue.created',
  QUEUE_UPDATED: 'queue.updated',
  QUEUE_COMPLETED: 'queue.completed',
  APPOINTMENT_CREATED: 'appointment.created',
  APPOINTMENT_UPDATED: 'appointment.updated',
  BILL_CREATED: 'bill.created',
  BILL_PAID: 'bill.paid',
  STOCK_LOW: 'stock.low',
  LAB_RESULT_READY: 'lab.result.ready',
  NOTIFICATION_CREATED: 'notification.created'
});

export const NOTIFICATION_CATEGORIES = Object.freeze([
  '所有',
  '待開賬單',
  '預約請求',
  '新隊列',
  '推廣優惠',
  '系統通知',
  'Waybill',
  'HealsPayment',
  '預付額支付'
]);

export const SUPPORTED_LOCALES = Object.freeze(['zh-Hant', 'zh-Hans', 'en']);
