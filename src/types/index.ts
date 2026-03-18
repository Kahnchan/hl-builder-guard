export interface ApprovedBuilder {
  address: string;
  refCode?: string;
  usageFee?: number; // decimal, e.g. 0.0002 = 0.02%
}
