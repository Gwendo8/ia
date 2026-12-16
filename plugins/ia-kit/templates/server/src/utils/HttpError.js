// Erreur avec un code HTTP, à lancer depuis les services ou les controllers.
// Exemple : throw new HttpError(404, 'Utilisateur introuvable');
// `reason` (facultatif) : étiquette pour que le front reconnaisse un cas précis et agisse en conséquence,
// ex. throw new HttpError(424, "yt-dlp n'est pas installé sur le serveur", undefined, 'outil-manquant').
export class HttpError extends Error {
  constructor(status, message, details, reason) {
    super(message);
    this.status = status;
    this.details = details;
    this.reason = reason;
  }
}
