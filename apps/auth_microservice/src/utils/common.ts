export const handleCatchError = (
  error: any,
): { status?: number; message: string } => {
  const status = error.response?.status;
  const message = error.response?.data?.message || error.message;

  return { status, message };
};
