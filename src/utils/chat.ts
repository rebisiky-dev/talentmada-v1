export const getConversationId = (
  candidatId: number,
  recruteurId: string,
  offreId?: string
) => {
  return `${candidatId}_${recruteurId}_${offreId || "general"}`;
};