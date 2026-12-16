import { describe, expect, it } from 'vitest';
import { ApiError } from '../services/api.js';
import { getErrorMessage, getFieldErrors } from './errorMessage.js';

describe('getErrorMessage', () => {
  it('traduit un serveur injoignable en phrase claire', () => {
    expect(getErrorMessage(new ApiError(0, 'Serveur injoignable'))).toMatch(/joindre le serveur/);
  });

  it("n'affiche jamais le message technique d'une erreur serveur", () => {
    expect(getErrorMessage(new ApiError(500, 'Internal Server Error'))).not.toMatch(/Internal/);
  });

  it('garde la phrase du back pour une panne d’un service extérieur (424)', () => {
    expect(getErrorMessage(new ApiError(424, 'Le service météo ne répond pas, réessaie plus tard'))).toBe(
      'Le service météo ne répond pas, réessaie plus tard',
    );
    expect(getErrorMessage(new ApiError(424, 'Erreur 424'))).toMatch(/erreur est survenue/);
  });

  it('garde le message métier du back pour un conflit', () => {
    expect(getErrorMessage(new ApiError(409, 'Cet email est déjà utilisé'))).toBe(
      'Cet email est déjà utilisé',
    );
  });
});

describe('getFieldErrors', () => {
  it('associe chaque message au champ concerné', () => {
    const error = new ApiError(400, 'Données invalides', [
      { path: ['email'], message: 'Adresse email invalide' },
      { path: ['email'], message: 'Deuxième message ignoré' },
      { path: ['address', 'city'], message: 'Ville obligatoire' },
    ]);

    expect(getFieldErrors(error)).toEqual({
      email: 'Adresse email invalide',
      'address.city': 'Ville obligatoire',
    });
  });
});
