import { cityIdFromPlace } from '@/domain';
import { toMobileCondition, toMobileStatus, toWebCondition } from '@/data/firebase/statusMap';

describe('status compartilhado com o painel', () => {
  it('traduz o status do kanban para o rótulo do cidadão', () => {
    expect(toMobileStatus('waiting_triage')).toBe('registered');
    expect(toMobileStatus('registered')).toBe('registered');
    expect(toMobileStatus('in_analysis')).toBe('in_analysis');
    expect(toMobileStatus('under_review')).toBe('in_analysis');
    expect(toMobileStatus('in_triage')).toBe('in_triage');
    expect(toMobileStatus('in_care')).toBe('in_care');
    expect(toMobileStatus('cancelled')).toBe('cancelled');
    expect(toMobileStatus('rescued')).toBe('rescued');
    expect(toMobileStatus('completed')).toBe('closed');
  });

  it('grava a condição observada no vocabulário da web', () => {
    expect(toWebCondition('apparently_well')).toBe('appears_ok');
    expect(toWebCondition('injured_or_at_risk')).toBe('injured_or_risk');
    expect(toMobileCondition('appears_ok')).toBe('apparently_well');
    expect(toMobileCondition('injured_or_risk')).toBe('injured_or_at_risk');
  });
});

describe('identificador da cidade', () => {
  it('usa o mesmo formato do município da organização', () => {
    expect(cityIdFromPlace('Estância', 'SE')).toBe('estancia-se');
    expect(cityIdFromPlace('Estância', 'Sergipe')).toBe('estancia-se');
    expect(cityIdFromPlace('São Paulo', 'São Paulo')).toBe('sao-paulo-sp');
  });

  it('recusa cidade ou UF desconhecida', () => {
    expect(cityIdFromPlace('', 'SE')).toBeNull();
    expect(cityIdFromPlace('Estância', 'Texas')).toBeNull();
  });
});
