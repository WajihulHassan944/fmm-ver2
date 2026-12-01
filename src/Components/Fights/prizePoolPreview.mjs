export const fighters = ['Red Corner', 'Blue Corner'];

export const initialPreview = {
  prizePoolOpen: false,
  pick: null,
  choice: null,
  checkout: null,
  paid: false,
};

export function updatePreview(state, action) {
  switch (action.type) {
    case 'save-pick':
      if (state.pick || !fighters.includes(action.pick)) return state;
      return { ...state, pick: action.pick };
    case 'open-prize-pool':
      return { ...state, prizePoolOpen: true };
    case 'stay-free':
      if (!state.pick || !state.prizePoolOpen || state.paid) return state;
      return { ...state, choice: 'free', checkout: null };
    case 'start-checkout':
      if (!state.pick || !state.prizePoolOpen || state.paid) return state;
      return { ...state, choice: 'paid', checkout: 'pending' };
    case 'cancel-checkout':
      if (state.checkout !== 'pending') return state;
      return { ...state, choice: null, checkout: null };
    case 'decline-payment':
      if (state.checkout !== 'pending') return state;
      return { ...state, checkout: 'declined' };
    case 'approve-payment':
      if (state.checkout !== 'pending') return state;
      return { ...state, checkout: null, paid: true };
    case 'reset':
      return initialPreview;
    default:
      return state;
  }
}

export function previewStandings(state) {
  const player = { name: 'You', pick: state.pick };
  return {
    free: state.pick ? [player] : [],
    paid: state.paid ? [player] : [],
  };
}
