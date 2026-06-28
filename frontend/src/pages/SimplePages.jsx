import { teamApi, managerApi, stadiumApi, refereeApi, leagueApi } from '../api';
import CrudPage from './CrudPage';
import { useApi } from '../hooks/useApi';
import { FormField } from '../components/ui';

// ─── TEAMS ─────────────────────────────────────────────────────────────────────
const TeamForm = ({ values, onChange }) => {
  const { data: leaguesData } = useApi(leagueApi.getAll);
  const leagues = leaguesData || [];
  const leagueList = leagues || [];
  return (
    <div className="grid grid-cols-2 gap-4">
      <FormField label="Team Name" required>
        <input name="teamName" className="form-input" value={values.teamName || ''} onChange={onChange} />
      </FormField>
      <FormField label="Short Name" required>
        <input name="shortName" className="form-input" value={values.shortName || ''} onChange={onChange} maxLength={10} />
      </FormField>
      <FormField label="League" required>
        <select name="leagueId" className="form-select" value={values.leagueId || ''} onChange={onChange}>
          <option value="">Select league</option>
          {leagueList.map(l => <option key={l.leagueId} value={l.leagueId}>{l.leagueName}</option>)}
        </select>
      </FormField>
      <FormField label="Founded Year">
        <input name="foundedYear" type="number" className="form-input" value={values.foundedYear || ''} onChange={onChange} />
      </FormField>
    </div>
  );
};

export function Teams() {
  return (
    <CrudPage
      title="Team"
      idKey="teamId"
      fetchAll={teamApi.getAll}
      createFn={teamApi.create}
      updateFn={teamApi.update}
      deleteFn={teamApi.remove}
      searchKey="teamName"
      defaultForm={{ teamName: '', shortName: '', leagueId: '', foundedYear: '' }}
      FormFields={TeamForm}
      columns={[
        { key: 'teamId',    label: '#' },
        { key: 'teamName',  label: 'Club',    render: r => <span className="font-semibold">{r.teamName}</span> },
        { key: 'shortName', label: 'Code' },
        { key: 'leagueName',label: 'League' },
        { key: 'foundedYear', label: 'Founded' },
        { key: 'managerName', label: 'Manager', render: r => r.managerName || <span className="text-text-muted">—</span> },
        { key: 'stadiumName', label: 'Stadium',  render: r => r.stadiumName || <span className="text-text-muted">—</span> },
      ]}
    />
  );
}

// ─── MANAGERS ──────────────────────────────────────────────────────────────────
const ManagerForm = ({ values, onChange }) => {
  const { data: teamsData } = useApi(teamApi.getAll);
  const teams = teamsData || [];
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2">
        <FormField label="Manager Name" required>
          <input name="managerName" className="form-input" value={values.managerName || ''} onChange={onChange} />
        </FormField>
      </div>
      <FormField label="Team" required>
        <select name="teamId" className="form-select" value={values.teamId || ''} onChange={onChange}>
          <option value="">Select team</option>
          {teams.map(t => <option key={t.teamId} value={t.teamId}>{t.teamName}</option>)}
        </select>
      </FormField>
      <FormField label="Nationality">
        <input name="nationality" className="form-input" value={values.nationality || ''} onChange={onChange} />
      </FormField>
      <FormField label="Age">
        <input name="age" type="number" className="form-input" value={values.age || ''} onChange={onChange} min={25} max={80} />
      </FormField>
    </div>
  );
};

export function Managers() {
  return (
    <CrudPage
      title="Manager"
      idKey="managerId"
      fetchAll={managerApi.getAll}
      createFn={managerApi.create}
      updateFn={managerApi.update}
      deleteFn={managerApi.remove}
      searchKey="managerName"
      defaultForm={{ managerName: '', teamId: '', nationality: '', age: '' }}
      FormFields={ManagerForm}
      columns={[
        { key: 'managerId',   label: '#' },
        { key: 'managerName', label: 'Manager', render: r => <span className="font-semibold">{r.managerName}</span> },
        { key: 'teamName',    label: 'Club' },
        { key: 'nationality', label: 'Nationality' },
        { key: 'age',         label: 'Age' },
      ]}
    />
  );
}

// ─── STADIUMS ──────────────────────────────────────────────────────────────────
const StadiumForm = ({ values, onChange }) => {
  const { data: teamsData } = useApi(teamApi.getAll);
  const teams = teamsData || [];
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2">
        <FormField label="Stadium Name" required>
          <input name="stadiumName" className="form-input" value={values.stadiumName || ''} onChange={onChange} />
        </FormField>
      </div>
      <FormField label="Team" required>
        <select name="teamId" className="form-select" value={values.teamId || ''} onChange={onChange}>
          <option value="">Select team</option>
          {teams.map(t => <option key={t.teamId} value={t.teamId}>{t.teamName}</option>)}
        </select>
      </FormField>
      <FormField label="City" required>
        <input name="city" className="form-input" value={values.city || ''} onChange={onChange} />
      </FormField>
      <FormField label="Capacity" required>
        <input name="capacity" type="number" className="form-input" value={values.capacity || ''} onChange={onChange} />
      </FormField>
    </div>
  );
};

export function Stadiums() {
  return (
    <CrudPage
      title="Stadium"
      idKey="stadiumId"
      fetchAll={stadiumApi.getAll}
      createFn={stadiumApi.create}
      updateFn={stadiumApi.update}
      deleteFn={stadiumApi.remove}
      searchKey="stadiumName"
      defaultForm={{ stadiumName: '', teamId: '', city: '', capacity: '' }}
      FormFields={StadiumForm}
      columns={[
        { key: 'stadiumId',   label: '#' },
        { key: 'stadiumName', label: 'Stadium', render: r => <span className="font-semibold">{r.stadiumName}</span> },
        { key: 'teamName',    label: 'Club' },
        { key: 'city',        label: 'City' },
        { key: 'capacity',    label: 'Capacity', render: r => r.capacity?.toLocaleString() },
      ]}
    />
  );
}

// ─── REFEREES ──────────────────────────────────────────────────────────────────
const RefereeForm = ({ values, onChange }) => (
  <div className="grid grid-cols-2 gap-4">
    <div className="col-span-2">
      <FormField label="Referee Name" required>
        <input name="refereeName" className="form-input" value={values.refereeName || ''} onChange={onChange} />
      </FormField>
    </div>
    <FormField label="Nationality">
      <input name="nationality" className="form-input" value={values.nationality || ''} onChange={onChange} />
    </FormField>
    <FormField label="Experience (years)">
      <input name="experienceYears" type="number" className="form-input" value={values.experienceYears || ''} onChange={onChange} />
    </FormField>
  </div>
);

export function Referees() {
  return (
    <CrudPage
      title="Referee"
      idKey="refereeId"
      fetchAll={refereeApi.getAll}
      createFn={refereeApi.create}
      updateFn={refereeApi.update}
      deleteFn={refereeApi.remove}
      searchKey="refereeName"
      defaultForm={{ refereeName: '', nationality: '', experienceYears: '' }}
      FormFields={RefereeForm}
      columns={[
        { key: 'refereeId',      label: '#' },
        { key: 'refereeName',    label: 'Referee', render: r => <span className="font-semibold">{r.refereeName}</span> },
        { key: 'nationality',    label: 'Nationality' },
        { key: 'experienceYears',label: 'Experience', render: r => `${r.experienceYears} yrs` },
      ]}
    />
  );
}
