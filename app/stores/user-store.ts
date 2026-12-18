import { create } from "zustand";
import { persist } from "zustand/middleware";
import { UserState } from "../lib/types";


export const useUserStore = create<UserState>()(
    persist(
        (set) => ({
            name: null,
            zelle: null,
            setName: (name) => set({name}),
            setZelle: (zelle) => set({zelle})
        }),
        { name: "user-storage "}
    )
)