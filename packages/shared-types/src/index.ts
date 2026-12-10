export type ServiceStatus =
  | 'RECEIVED'
  | 'INITIAL_INSPECTION'
  | 'AWAITING_CUSTOMER_APPROVAL'
  | 'PENDING_DISPATCH'
  | 'DISPATCHED'
  | 'AWAITING_RETURN'
  | 'RETURNED_TO_SHOP'
  | 'FINAL_INSPECTION'
  | 'WAITING_FOR_SPARE_PARTS'
  | 'UNDER_REPAIR'
  | 'READY_FOR_COLLECTION'
  | 'COLLECTED'
  | 'UNREPAIRABLE'
  | 'REPAIR_REJECTED'
  | 'CANCELLED';

export interface ServiceTicketSummary {
  id: string;
  ticketNumber: string;
  customerName: string;
  productLabel: string;
  status: ServiceStatus;
  receivedAt: string;
  expectedCompletionAt?: string;
}

export interface ApiError {
  code: string;
  message: string;
  requestId?: string;
}
