import { useCallback } from 'react';
import { useAppContext, type HouseholdProfile } from '../context/AppContext';

/**
 * Hook for reading, saving, and resetting the household profile.
 */
export function useProfile() {
  const { state, dispatch, navigate } = useAppContext();

  const saveProfile = useCallback(
    (profile: HouseholdProfile) => {
      dispatch({ type: 'SET_PROFILE', profile });
      navigate('dashboard');
    },
    [dispatch, navigate],
  );

  const resetProfile = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, [dispatch]);

  return {
    profile: state.profile,
    saveProfile,
    resetProfile,
  };
}
