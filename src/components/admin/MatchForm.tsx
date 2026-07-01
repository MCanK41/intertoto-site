interface RosterEntry {
  team: "A" | "B";
  goals: number;
  assists: number;
  isMotm: boolean;
}

interface MatchFormProps {
  seasonId: string;
  players: { id: string; displayName: string }[];
  action: (formData: FormData) => void;
  matchId?: string;
  defaultValues: {
    weekNumber: number;
    playedOn: string;
    teamAName: string;
    teamBName: string;
    scoreA: number;
    scoreB: number;
    rosterByPlayer: Map<string, RosterEntry>;
  };
}

export function MatchForm({ seasonId, players, action, matchId, defaultValues }: MatchFormProps) {
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="seasonId" value={seasonId} />
      {matchId && <input type="hidden" name="matchId" value={matchId} />}

      <div className="grid grid-cols-2 gap-3 max-w-md">
        <div>
          <label className="block text-sm font-medium mb-1">Hafta No</label>
          <input
            name="weekNumber"
            type="number"
            required
            defaultValue={defaultValues.weekNumber}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Tarih</label>
          <input
            name="playedOn"
            type="date"
            required
            defaultValue={defaultValues.playedOn}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">A Takımı adı</label>
          <input
            name="teamAName"
            defaultValue={defaultValues.teamAName}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">B Takımı adı</label>
          <input
            name="teamBName"
            defaultValue={defaultValues.teamBName}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">A Takımı Skoru</label>
          <input
            name="scoreA"
            type="number"
            required
            defaultValue={defaultValues.scoreA}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">B Takımı Skoru</label>
          <input
            name="scoreB"
            type="number"
            required
            defaultValue={defaultValues.scoreB}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-2">Kadro</h3>
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <div className="grid grid-cols-[1fr_5rem_4rem_4rem_3.5rem] gap-2 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500">
            <span>Oyuncu</span>
            <span>Takım</span>
            <span>Gol</span>
            <span>Asist</span>
            <span>MVP</span>
          </div>
          {players.map((player) => {
            const roster = defaultValues.rosterByPlayer.get(player.id);
            return (
              <div
                key={player.id}
                className="grid grid-cols-[1fr_5rem_4rem_4rem_3.5rem] gap-2 items-center px-3 py-2 border-t border-slate-100"
              >
                <span className="text-sm font-medium truncate">{player.displayName}</span>
                <select
                  name={`player_${player.id}_team`}
                  defaultValue={roster?.team ?? ""}
                  className="rounded border border-slate-300 px-1 py-1 text-sm"
                >
                  <option value="">-</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                </select>
                <input
                  name={`player_${player.id}_goals`}
                  type="number"
                  min={0}
                  defaultValue={roster?.goals ?? 0}
                  className="w-14 rounded border border-slate-300 px-1 py-0.5 text-sm"
                />
                <input
                  name={`player_${player.id}_assists`}
                  type="number"
                  min={0}
                  defaultValue={roster?.assists ?? 0}
                  className="w-14 rounded border border-slate-300 px-1 py-0.5 text-sm"
                />
                <input
                  type="checkbox"
                  name={`player_${player.id}_motm`}
                  defaultChecked={roster?.isMotm ?? false}
                  className="justify-self-start"
                />
              </div>
            );
          })}
        </div>
      </div>

      <button type="submit" className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium">
        Kaydet
      </button>
    </form>
  );
}
