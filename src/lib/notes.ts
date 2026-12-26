import a from "@/content/cases/CCAO-F.notes.json";
import b from "@/content/cases/CCDV-F.notes.json";
import c from "@/content/cases/CCDV-P.notes.json";
import d from "@/content/cases/CCAR-F.notes.json";
import e from "@/content/cases/CCAR-P.notes.json";
const notes: Record<string, string[][]> = { "CCAO-F": a, "CCDV-F": b, "CCDV-P": c, "CCAR-F": d, "CCAR-P": e };
export const lessonNotes = (code: string, n: number) => notes[code][n - 1];
