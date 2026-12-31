"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Dropdown } from "react-bootstrap";
import { LogOut, User } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import Avatar from "./Avatar";

export default function ProfileCard({
  user,
}: {
  user: { name: string; image: string };
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <Dropdown align="end">
      <Dropdown.Toggle
        as="div"
        id="profile-dropdown"
        className="profile-toggle"
      >
        <span className="small">{user.name}</span>
        <Avatar name={user.name} src={user.image} size={32} />
      </Dropdown.Toggle>

      <Dropdown.Menu>
        <Dropdown.Item
          as={Link}
          href="/profile"
          className="d-flex align-items-center gap-2"
        >
          <User size={16} />
          Profile
        </Dropdown.Item>
        <Dropdown.Divider />
        <Dropdown.Item
          as="button"
          className="d-flex align-items-center gap-2"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await logoutAction();
            })
          }
        >
          <LogOut size={16} />
          Log out
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
}
