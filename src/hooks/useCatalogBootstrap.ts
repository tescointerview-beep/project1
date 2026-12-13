import { useEffect } from 'react';
import {
  loadCatalog,
  selectCatalogError,
  selectCatalogStatus,
} from '../store';
import { useAppDispatch, useAppSelector } from './useRedux';

export function useCatalogBootstrap() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectCatalogStatus);
  const error = useAppSelector(selectCatalogError);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(loadCatalog());
    }
  }, [dispatch, status]);

  const reload = () => {
    dispatch(loadCatalog());
  };

  return { status, error, reload };
}
