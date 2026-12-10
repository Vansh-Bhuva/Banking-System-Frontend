export const isOutgoing = (tx, accountNumber) =>
  tx.senderAccountNumber === accountNumber;

export const isSettled = (tx) => tx.status === "COMPLETED";

export const txSign = (tx, accountNumber) => {
  if (!isSettled(tx)) return "•";
  return isOutgoing(tx, accountNumber) ? "-" : "+";
};

export const txColor = (tx, accountNumber) => {
  if (!isSettled(tx)) return "text-slate-400";
  return isOutgoing(tx, accountNumber) ? "text-red-600" : "text-green-600";
};

export const txLabel = (tx, accountNumber) =>
  isOutgoing(tx, accountNumber) ? "Sent to" : "Received from";

export const txCounterparty = (tx, accountNumber) =>
  tx.senderAccountNumber === "CASH-DEPOSIT"
    ? "Cash deposit (bank branch)"
    : isOutgoing(tx, accountNumber)
      ? tx.receiverAccountNumber
      : tx.senderAccountNumber;