export type Id = string;
/** 'YYYY-MM-DD', theo lịch địa phương. Không dùng Date để tránh lệch múi giờ. */
export type IsoDate = string;
/** Số nguyên đồng. */
export type Dong = number;

export type Wallet = {
  id: Id;
  name: string;
  openingBalance: Dong;
  /** Lần đối soát khớp gần nhất: cuối ngày date, ngân hàng báo balance. */
  reconciled: { date: IsoDate; balance: Dong } | null;
};
export type Category = { id: Id; name: string };
/** month: 'YYYY-MM'. Áp dụng từ tháng đó tới khi có mức mới. */
export type Budget = { month: string; limit: Dong };
export type Rule = { id: Id; contains: string; categoryId: Id };

/** amount luôn > 0; chiều tiền nằm ở kind. importKeys rỗng nếu nhập tay. */
type Base = { id: Id; date: IsoDate; amount: Dong; note: string; importKeys: string[] };
export type Entry = Base & { kind: 'income' | 'expense'; walletId: Id; categoryId: Id | null };
export type Transfer = Base & { kind: 'transfer'; fromWalletId: Id; toWalletId: Id };
export type Transaction = Entry | Transfer;

/** Một lần nhập sao kê. Giao dịch thuộc lần nhập nào thì tra qua importKeys, không lưu hai nơi. */
export type ImportBatch = { id: Id; walletId: Id; fileName: string; importedAt: string; keys: string[] };
