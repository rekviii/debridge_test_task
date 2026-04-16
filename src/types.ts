export interface BytesField {
  bytesValue?: string;
  bytesArrayValue?: string;
  Base64Value?: string;
  stringValue: string;
  bigIntegerValue?: number;
}

export interface OrdersRequest {
  maker?: string;
  fulfiller?: string;
  creator?: string;
  skip: number;
  take: number;
  giveChainIds?: number[];
  takeChainIds?: number[];
  orderStates?: string[];
  externalCallStates?: string[];
  filter?: string;
  referralCode?: number;
  filterMode?: 'CrossChain' | 'SameChain' | 'Mixed';
  blockTimestampFrom?: string;
  blockTimestampTo?: string;
}

export interface Order {
  orderId: BytesField;
  creationTimestamp: number;
  state: string;
  externalCallState: string;
  tradeType?: string;
  unlockAuthorityDst?: BytesField;
  createEventTransactionHash?: BytesField;
  giveOfferWithMetadata?: Record<string, unknown>;
  takeOfferWithMetadata?: Record<string, unknown>;
  orderMetadata?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface OrderDetails {
  orderId: BytesField;
  makerSrc?: BytesField;
  receiverDst?: BytesField;
  givePatchAuthoritySrc?: BytesField;
  orderAuthorityAddressDst?: BytesField;
  allowedTakerDst?: BytesField;
  allowedCancelBeneficiarySrc?: BytesField;
  taker?: BytesField;
  unlockAuthorityDst?: BytesField;
  unlockBeneficiarySrc?: BytesField;
  cancelBeneficiarySrc?: BytesField;
  createdSrcEventMetadata?: Record<string, unknown>;
  fulfilledDstEventMetadata?: Record<string, unknown>;
  state?: string;
  [key: string]: unknown;
}

export interface OrdersResponse {
  orders: Order[];
  totalCount: number;
}
